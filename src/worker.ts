import astro from '@astrojs/cloudflare/entrypoints/server';
import { productionRedirectUrl } from './lib/seo';

/**
 * Static HTML is served by the assets binding before Astro middleware runs,
 * and Worker routes skip Cloudflare's Always Use HTTPS. Collapse HTTP and
 * www onto the HTTPS apex here so every public URL has one canonical host.
 */
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const redirectTo = productionRedirectUrl(request);
    if (redirectTo) return Response.redirect(redirectTo, 301);
    return astro.fetch(request, env as never, ctx as never);
  },
};
