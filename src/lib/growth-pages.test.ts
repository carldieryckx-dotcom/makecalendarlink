/**
 * New public pages must keep the same technical SEO contract as PR #3:
 * trailing-slash HTTPS canonicals, presence in the content sources that feed
 * the sitemap, and no accidental noindex on marketing pages.
 */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES } from '../data/guides';
import { USE_CASES } from '../data/use-cases';
import { canonicalHref } from './seo';

const root = fileURLToPath(new URL('../..', import.meta.url));
const read = (relative: string) => readFileSync(join(root, relative), 'utf8');

const NEW_PATHS = [
  '/for/substack/',
  '/for/mailchimp/',
  '/for/beehiiv/',
  '/for/hubspot/',
  '/for/notion/',
  '/vs-calndr/',
  '/how-to/ics-file/',
];

describe('growth sprint pages', () => {
  it('adds the platform use cases and keeps unique slugs', () => {
    const slugs = USE_CASES.map((item) => item.slug);
    expect(slugs).toEqual(expect.arrayContaining(['substack', 'mailchimp', 'beehiiv', 'hubspot', 'notion']));
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('upgrades the .ics guide title, import steps and FAQ', () => {
    const ics = GUIDES.find((guide) => guide.slug === 'ics-file');
    expect(ics?.title).toMatch(/Apple, Outlook or Google/);
    expect(ics?.description.length).toBeGreaterThan(80);
    expect(ics?.sections.some((section) => /Apple Calendar/.test(section.h2))).toBe(true);
    expect(ics?.sections.some((section) => /Outlook desktop/.test(section.h2))).toBe(true);
    expect(ics?.sections.some((section) => /Google Calendar/.test(section.h2))).toBe(true);
    expect(ics?.sections.some((section) => /VTIMEZONE/.test(section.h2))).toBe(true);
    expect(ics?.faq.length).toBeGreaterThanOrEqual(5);
  });

  it('emits exact trailing-slash HTTPS canonicals for every new public URL', () => {
    for (const path of NEW_PATHS) {
      expect(canonicalHref(path)).toBe(`https://makecalendarlink.com${path}`);
      expect(canonicalHref(path.replace(/\/$/, ''))).toBe(`https://makecalendarlink.com${path}`);
    }
    expect(canonicalHref('/vs-calndr')).toBe('https://makecalendarlink.com/vs-calndr/');
  });

  it('gives the Calndr comparison a self-canonical path and honest rebrand note', () => {
    const page = read('src/pages/vs-calndr.astro');
    expect(page).toContain('path="/vs-calndr"');
    expect(page).toContain('canonicalHref(\'/vs-calndr\')');
    expect(page).toMatch(/AddCal/);
    expect(page).toMatch(/MIT/);
    expect(page).toMatch(/no account/i);
  });

  it('links the new pages from the guides hub and footer', () => {
    const hub = read('src/pages/how-to/index.astro');
    const layout = read('src/layouts/Base.astro');
    expect(hub).toContain('/vs-calndr/');
    expect(hub).toContain('USE_CASES.map');
    expect(layout).toContain('/vs-calndr/');
  });

  it('keeps font-preview out of the sitemap filter', () => {
    expect(read('astro.config.mjs')).toContain('/font-preview');
  });

  it('exposes an embed attribution toggle that is on by default', () => {
    const embed = read('src/pages/embed.astro');
    expect(embed).toContain('id="embed-attribution"');
    expect(embed).toMatch(/id="embed-attribution"[^>]*checked/);
    expect(embed).toContain('data-attribution="false"');
    expect(read('widget/embed.ts')).toContain('https://makecalendarlink.com/');
    expect(read('src/lib/output.ts')).toContain('data-attribution');
    expect(embed).toContain("document.createElement('div')");
    expect(embed).not.toContain('cloneNode');
  });
});

describe('built HTML canonicals', () => {
  const clientDir = join(root, 'dist/client');

  it('matches trailing-slash canonicals on built public pages when dist exists', () => {
    if (!existsSync(clientDir)) return;

    const files: Record<string, string> = {
      '/for/substack/': 'for/substack/index.html',
      '/for/mailchimp/': 'for/mailchimp/index.html',
      '/for/beehiiv/': 'for/beehiiv/index.html',
      '/for/hubspot/': 'for/hubspot/index.html',
      '/for/notion/': 'for/notion/index.html',
      '/vs-calndr/': 'vs-calndr/index.html',
      '/how-to/ics-file/': 'how-to/ics-file/index.html',
    };

    for (const [path, file] of Object.entries(files)) {
      const html = readFileSync(join(clientDir, file), 'utf8');
      const canonical = `https://makecalendarlink.com${path}`;
      expect(html, file).toContain(`<link rel="canonical" href="${canonical}">`);
      expect(html, file).toContain(`<meta property="og:url" content="${canonical}">`);
      expect(html, file).not.toMatch(/noindex/);
    }
  });
});
