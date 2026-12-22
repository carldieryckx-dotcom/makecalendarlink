import { SITE } from '../config';

/** Applied to user-generated endpoints that must never appear in search results. */
export const NOINDEX_ROBOTS = 'noindex, nofollow';

const PRODUCTION_HOSTS = new Set(['makecalendarlink.com', 'www.makecalendarlink.com']);

/**
 * Public pages are served with a trailing slash (`/terms` → `/terms/`).
 * Canonicals, Open Graph URLs, JSON-LD and the sitemap all have to use that
 * exact 200 URL. The homepage is the origin plus `/`.
 */
export function canonicalHref(path: string, site: string = SITE.url): string {
  const origin = site.replace(/\/+$/, '');
  let pathname = path;

  if (/^https?:\/\//i.test(path)) {
    pathname = new URL(path).pathname;
  }

  pathname = pathname.split('?')[0]?.split('#')[0] || '/';
  if (!pathname.startsWith('/')) pathname = `/${pathname}`;
  if (pathname !== '/' && !pathname.endsWith('/')) pathname += '/';

  return pathname === '/' ? `${origin}/` : `${origin}${pathname}`;
}

/** Paths whose response body or URL contains a user event or an unlisted key. */
export function isUserGeneratedPath(pathname: string): boolean {
  return (
    pathname === '/api/ics' ||
    pathname.startsWith('/api/ics/') ||
    pathname === '/api/links' ||
    pathname.startsWith('/api/links/') ||
    pathname.startsWith('/e/') ||
    pathname.startsWith('/stats/') ||
    pathname.startsWith('/go/')
  );
}

export function withNoindex(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', NOINDEX_ROBOTS);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function requestScheme(request: Request, url: URL): string {
  const forwarded = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  if (forwarded) return forwarded.toLowerCase();

  const visitor = request.headers.get('cf-visitor');
  if (visitor) {
    try {
      const scheme = (JSON.parse(visitor) as { scheme?: string }).scheme;
      if (scheme) return scheme.toLowerCase();
    } catch {
      // Ignore a malformed CF-Visitor header and fall through to the URL.
    }
  }

  return url.protocol.replace(':', '').toLowerCase();
}

/**
 * Production currently serves plain HTTP with 200, which is why Search Console
 * still lists `http://makecalendarlink.com/...`. Collapse HTTP and www onto the
 * HTTPS apex in one hop. Localhost and preview hosts are left alone.
 */
export function productionRedirectUrl(request: Request): string | null {
  const url = new URL(request.url);
  const hostHeader = request.headers.get('host')?.split(':')[0]?.toLowerCase();
  const hostname = (hostHeader || url.hostname).toLowerCase();
  if (!PRODUCTION_HOSTS.has(hostname) && !PRODUCTION_HOSTS.has(url.hostname)) return null;

  // Wrangler preview presents the custom domain over HTTP and is not on the
  // Cloudflare edge. Redirecting there loops. Production requests always carry
  // CF-Ray or CF-Visitor.
  const onCloudflare = Boolean(
    request.headers.get('cf-ray') || request.headers.get('cf-visitor'),
  );
  if (!onCloudflare) return null;

  const scheme = requestScheme(request, url);
  const needsHttps = scheme === 'http';
  const needsApex = hostname === 'www.makecalendarlink.com' || url.hostname === 'www.makecalendarlink.com';
  if (!needsHttps && !needsApex) return null;

  const target = new URL(url.toString());
  target.protocol = 'https:';
  target.hostname = 'makecalendarlink.com';
  target.port = '';
  return target.toString();
}
