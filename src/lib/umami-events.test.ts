/**
 * Conversion tracking must stay privacy-safe: no-op without Umami, and never
 * forward user-entered event text.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { trackConversion } from './umami';

function setWindow(value: unknown) {
  vi.stubGlobal('window', value);
}

const root = fileURLToPath(new URL('../..', import.meta.url));
const read = (relative: string) => readFileSync(join(root, relative), 'utf8');

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Umami conversion helper', () => {
  it('is a no-op when window.umami is absent', () => {
    setWindow({});
    expect(() => trackConversion('copy-calendar-link', { provider: 'google' })).not.toThrow();
    expect(() => trackConversion('download-ics')).not.toThrow();
  });

  it('is a no-op when track is not a function', () => {
    setWindow({ umami: { track: 'nope' } });
    expect(() => trackConversion('copy-embed-code')).not.toThrow();
  });

  it('sends only the event name and an allow-listed provider', () => {
    const track = vi.fn();
    setWindow({ umami: { track } });

    trackConversion('copy-calendar-link', { provider: 'google' });
    expect(track).toHaveBeenCalledWith('copy-calendar-link', { provider: 'google' });

    track.mockClear();
    trackConversion('copy-calendar-link', { provider: 'Q4 product webinar' });
    expect(track).toHaveBeenCalledWith('copy-calendar-link');
    expect(JSON.stringify(track.mock.calls)).not.toMatch(/webinar|title|description|location|email/i);
  });

  it('never forwards extra payload fields', () => {
    const track = vi.fn();
    setWindow({ umami: { track } });
    trackConversion('create-share-link', {
      provider: 'all',
      title: 'Secret event',
    } as { provider: string });
    expect(track).toHaveBeenCalledWith('create-share-link', { provider: 'all' });
    expect(JSON.stringify(track.mock.calls[0])).not.toContain('Secret event');
  });

  it('is wired on the generator and embed builder, and documented on privacy', () => {
    const generator = read('src/scripts/generator.ts');
    const embed = read('src/pages/embed.astro');
    const privacy = read('src/pages/privacy.astro');
    expect(generator).toContain("trackConversion('copy-calendar-link'");
    expect(generator).toContain("trackConversion('download-ics'");
    expect(generator).toContain("trackConversion('create-share-link')");
    expect(generator).toContain("trackConversion('copy-embed-code')");
    expect(embed).toContain("trackConversion('copy-embed-code')");
    expect(privacy).toMatch(/anonymous action counts/i);
    expect(privacy).toMatch(/never include the event title/i);
  });
});
