import { defineMiddleware } from 'astro:middleware';
import {
  isUserGeneratedPath,
  NOINDEX_ROBOTS,
  productionRedirectUrl,
  withNoindex,
} from './lib/seo';

export const onRequest = defineMiddleware(async (context, next) => {
  const redirectTo = productionRedirectUrl(context.request);
  if (redirectTo) {
    return context.redirect(redirectTo, 301);
  }

  const response = await next();
  if (!isUserGeneratedPath(context.url.pathname)) return response;

  const tagged = withNoindex(response);
  // `next()` responses can be immutable; withNoindex always returns a fresh one.
  if (!tagged.headers.has('X-Robots-Tag')) {
    tagged.headers.set('X-Robots-Tag', NOINDEX_ROBOTS);
  }
  return tagged;
});
