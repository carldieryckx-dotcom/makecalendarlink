import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodeEvent } from './encode';
import {
  canonicalHref,
  isUserGeneratedPath,
  NOINDEX_ROBOTS,
  productionRedirectUrl,
} from './seo';
import { GET as getIcs } from '../pages/api/ics';
import { GET as getLinks } from '../pages/api/links';
import type { CalendarEvent } from './event';

const root = fileURLToPath(new URL('../..', import.meta.url));
const read = (relative: string) => readFileSync(join(root, relative), 'utf8');

const sample: CalendarEvent = {
  title: 'Product webinar',
  start: '2026-07-15T14:00',
  end: '2026-07-15T15:30',
  timeZone: 'Europe/Brussels',
};

const apiContext = (request: Request, extras: Record<string, unknown> = {}) =>
  ({
    request,
    params: {},
    locals: {},
    redirect: (location: string, status = 302) =>
      new Response(null, { status, headers: { location } }),
    ...extras,
  }) as never;

describe('canonical URLs', () => {
  it('keeps the homepage slash and adds a trailing slash everywhere else', () => {
    expect(canonicalHref('/')).toBe('https://makecalendarlink.com/');
    expect(canonicalHref('/terms')).toBe('https://makecalendarlink.com/terms/');
    expect(canonicalHref('/terms/')).toBe('https://makecalendarlink.com/terms/');
    expect(canonicalHref('/how-to/outlook')).toBe('https://makecalendarlink.com/how-to/outlook/');
    expect(canonicalHref('/for/newsletters')).toBe('https://makecalendarlink.com/for/newsletters/');
  });

  it('always emits HTTPS on the production host', () => {
    expect(canonicalHref('/privacy')).toMatch(/^https:\/\/makecalendarlink\.com\//);
    expect(canonicalHref('http://makecalendarlink.com/privacy')).toBe(
      'https://makecalendarlink.com/privacy/',
    );
  });

  it('is what the shared layout uses for the canonical tag', () => {
    const layout = read('src/layouts/Base.astro');
    expect(layout).toContain('canonicalHref(path ?? Astro.url.pathname)');
    expect(layout).not.toContain(".replace(/(.+)\\/$/, '$1')");
  });
});

describe('sitemap and trailing slash wiring', () => {
  const astro = read('astro.config.mjs');
  const robots = read('public/robots.txt');

  it('keeps sitemap URLs on the trailing-slash form that returns HTTP 200', () => {
    expect(astro).not.toContain("trailingSlash: 'always'");
    expect(astro).toContain("url.pathname += '/'");
  });

  it('keeps font-preview and user-generated endpoints out of the sitemap', () => {
    expect(astro).toContain('/font-preview');
    expect(astro).toMatch(/stats\|e\|go/);
    expect(astro).toMatch(/api\\\/\(ics\|links\)/);
  });

  it('does not block /api/ics in robots.txt, so Google can recrawl the noindex header', () => {
    expect(robots).not.toMatch(/Disallow:\s*\/api\/ics/);
    expect(robots).not.toMatch(/Disallow:\s*\/e\//);
    expect(robots).not.toMatch(/Disallow:\s*\/stats\//);
    expect(robots).toContain('Sitemap: https://makecalendarlink.com/sitemap-index.xml');
  });

  it('routes the Worker through the HTTPS wrapper', () => {
    expect(read('wrangler.jsonc')).toContain('"main": "./src/worker.ts"');
    expect(read('src/worker.ts')).toContain('productionRedirectUrl');
  });
});

describe('noindex on user-generated endpoints', () => {
  it('treats payload URLs, dashboards and tracked redirects as private', () => {
    expect(isUserGeneratedPath('/api/ics')).toBe(true);
    expect(isUserGeneratedPath('/api/links')).toBe(true);
    expect(isUserGeneratedPath('/e/abc')).toBe(true);
    expect(isUserGeneratedPath('/stats/abc123')).toBe(true);
    expect(isUserGeneratedPath('/go/google')).toBe(true);
    expect(isUserGeneratedPath('/for/newsletters/')).toBe(false);
    expect(isUserGeneratedPath('/api/')).toBe(false);
  });

  it('sends X-Robots-Tag on /api/ics, including error responses', async () => {
    const missing = await getIcs(apiContext(new Request('https://makecalendarlink.com/api/ics')));
    expect(missing.status).toBe(400);
    expect(missing.headers.get('X-Robots-Tag')).toBe(NOINDEX_ROBOTS);

    const ok = await getIcs(
      apiContext(
        new Request(`https://makecalendarlink.com/api/ics?e=${encodeEvent(sample)}`),
      ),
    );
    expect(ok.status).toBe(200);
    expect(ok.headers.get('content-type')).toContain('text/calendar');
    expect(ok.headers.get('X-Robots-Tag')).toBe(NOINDEX_ROBOTS);
  });

  it('sends X-Robots-Tag on /api/links', async () => {
    const response = await getLinks(
      apiContext(new Request('https://makecalendarlink.com/api/links')),
    );
    expect(response.headers.get('X-Robots-Tag')).toBe(NOINDEX_ROBOTS);
  });

  it('sends X-Robots-Tag on /go/:provider', () => {
    const source = read('src/pages/go/[provider].ts');
    expect(source).toContain('X-Robots-Tag');
    expect(source).toContain('NOINDEX_ROBOTS');
  });

  it('marks share pages and dashboards noindex, nofollow in HTML and headers', () => {
    const share = read('src/pages/e/[data].astro');
    const stats = read('src/pages/stats/[key].astro');
    const layout = read('src/layouts/Base.astro');

    expect(share).toContain('X-Robots-Tag');
    expect(share).toContain('nofollow');
    expect(share).toContain('Made with');
    expect(share).toContain('https://makecalendarlink.com/');
    expect(share).toContain('analytics={false}');
    expect(stats).toContain('X-Robots-Tag');
    expect(stats).toContain('nofollow');
    expect(layout).toContain('NOINDEX_ROBOTS');
    expect(read('src/lib/seo.ts')).toContain("noindex, nofollow");
  });
});

describe('HTTPS canonical host', () => {
  it('redirects production HTTP and www onto the HTTPS apex', () => {
    const cf = { 'cf-ray': 'test', host: 'makecalendarlink.com' };
    expect(
      productionRedirectUrl(
        new Request('http://makecalendarlink.com/vs-addevent/', { headers: cf }),
      ),
    ).toBe('https://makecalendarlink.com/vs-addevent/');
    expect(
      productionRedirectUrl(
        new Request('https://makecalendarlink.com/terms/', {
          headers: { ...cf, 'x-forwarded-proto': 'http' },
        }),
      ),
    ).toBe('https://makecalendarlink.com/terms/');
    expect(
      productionRedirectUrl(
        new Request('https://www.makecalendarlink.com/', {
          headers: { 'cf-ray': 'test', host: 'www.makecalendarlink.com' },
        }),
      ),
    ).toBe('https://makecalendarlink.com/');
    expect(
      productionRedirectUrl(
        new Request('https://makecalendarlink.com/', { headers: cf }),
      ),
    ).toBeNull();
    expect(productionRedirectUrl(new Request('http://localhost:4321/'))).toBeNull();
    expect(
      productionRedirectUrl(new Request('http://makecalendarlink.com/terms/')),
    ).toBeNull();
  });
});
