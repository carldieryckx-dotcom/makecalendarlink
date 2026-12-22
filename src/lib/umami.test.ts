/**
 * Site-wide Umami Cloud wiring.
 *
 * The tracker lives in the shared layout so every public page picks it up.
 * These tests pin the vendor snippet, keep it out of the third-party widget,
 * and fail if a Content-Security-Policy is added later without allowing the
 * hosts the current cloud script actually talks to.
 */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const read = (relative: string) => readFileSync(join(root, relative), 'utf8');

/** Hosts the current Umami Cloud tracker needs if a CSP is ever added. */
const UMAMI_CSP_HOSTS = [
  'https://cloud.umami.is',
  'https://gateway.umami.is',
  'https://api-gateway.umami.dev',
];

function walk(dir: string, files: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === '.git' || name === '.astro') continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else if (!/\.(png|svg|woff2|ico|jpg|jpeg|webp|gif)$/i.test(name)) files.push(path);
  }
  return files;
}

function looksLikeCspPolicy(path: string, text: string): boolean {
  if (path.endsWith('.test.ts')) return false;
  if (path.endsWith('_headers')) return /Content-Security-Policy/i.test(text);
  return /Content-Security-Policy\s*[:=]/i.test(text) || /(?:script-src|connect-src)\s/i.test(text);
}

describe('Umami Cloud snippet', () => {
  const layout = read('src/layouts/Base.astro');

  it('loads the exact vendor snippet from the shared layout', () => {
    expect(layout).toContain('src="https://cloud.umami.is/script.js"');
    expect(layout).toContain('data-website-id="a67d0fbe-9fd5-40ae-bfcc-be0bf45fce8e"');
    expect(layout).toMatch(
      /<script\s+is:inline\s+defer\s+src="https:\/\/cloud\.umami\.is\/script\.js"\s+data-website-id="a67d0fbe-9fd5-40ae-bfcc-be0bf45fce8e"\s*\/>/,
    );
  });

  it('is opted out on share pages and click dashboards', () => {
    expect(read('src/pages/e/[data].astro')).toContain('analytics={false}');
    expect(read('src/pages/stats/[key].astro')).toContain('analytics={false}');
  });

  it('is absent from the standalone embed widget', () => {
    const widget = read('widget/embed.ts');
    expect(widget).not.toMatch(/umami/i);
    expect(widget).not.toContain('cloud.umami.is');
    expect(widget).not.toContain('a67d0fbe-9fd5-40ae-bfcc-be0bf45fce8e');
  });
});

describe('privacy copy', () => {
  const privacy = read('src/pages/privacy.astro');

  it('describes cookieless Umami Cloud analytics in the EU', () => {
    expect(privacy).toMatch(/Umami Cloud/);
    expect(privacy).toMatch(/cookieless/i);
    expect(privacy).toMatch(/privacy-friendly/i);
    expect(privacy).toMatch(/\bEU\b/);
    expect(privacy).toMatch(/no cookies|uses no\s+cookies/i);
    expect(privacy).toMatch(/no personal data|stores no personal data/i);
  });

  it('no longer claims the site has no analytics script', () => {
    expect(privacy).not.toMatch(/No analytics script/i);
  });
});

describe('Content-Security-Policy', () => {
  it('allows the Umami script and collection hosts wherever a CSP is defined', () => {
    const cspFiles = walk(root).filter((path) => looksLikeCspPolicy(path, readFileSync(path, 'utf8')));

    for (const path of cspFiles) {
      const text = readFileSync(path, 'utf8');
      for (const host of UMAMI_CSP_HOSTS) {
        expect(text, `${path} must allow ${host}`).toContain(host);
      }
    }
  });
});
