import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Keep this in sync with SITE.url in src/config.ts.
const site = 'https://makecalendarlink.com';

export default defineConfig({
  site,

  // Directory output is served at `/terms/`. Canonicals and the sitemap use
  // that same trailing-slash URL. trailingSlash stays at the default so
  // existing `/api/ics?e=` and `/e/<payload>` links keep working as-is.

  // Everything is prerendered by default. The handful of dynamic routes
  // (/go, /api, /e, /stats) opt out with `export const prerender = false`.
  output: 'static',
  adapter: cloudflare({ imageService: 'passthrough' }),

  // Nothing here needs server-side sessions, and leaving them on would require
  // a KV namespace just to deploy.
  session: false,

  integrations: [
    sitemap({
      // Dashboards, generated event pages and the JSON endpoints are noindex.
      // The /api docs page itself should stay in. font-preview is an internal
      // noindex page and does not belong in the sitemap either.
      filter: (page) => {
        const path = new URL(page).pathname;
        if (path === '/font-preview' || path === '/font-preview/') return false;
        return !/^\/(stats|e|go)\//.test(path) && !/^\/api\/(ics|links)/.test(path);
      },
      serialize(item) {
        const url = new URL(item.url);
        if (url.pathname !== '/' && !url.pathname.endsWith('/')) {
          url.pathname += '/';
        }
        item.url = url.href;
        return item;
      },
      changefreq: 'weekly',
      lastmod: new Date(),
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
    build: { assetsInlineLimit: 2048 },
  },

  build: { inlineStylesheets: 'auto' },

  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },

  compressHTML: true,
});
