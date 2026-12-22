/**
 * Privacy-friendly conversion counts for this site's own pages.
 *
 * Umami is loaded from the shared layout. Ad blockers, offline use and the
 * share pages (where the tracker is omitted) all mean `window.umami` may be
 * missing. Every call is a no-op in that case.
 *
 * Payloads never include event titles, descriptions, locations, dates, emails
 * or any other user-entered text. The only optional property is a calendar
 * provider name from a fixed allow-list.
 */

export const CONVERSION_EVENTS = [
  'copy-calendar-link',
  'download-ics',
  'create-share-link',
  'copy-embed-code',
] as const;

export type ConversionEvent = (typeof CONVERSION_EVENTS)[number];

export const TRACK_PROVIDERS = ['google', 'outlook', 'office365', 'yahoo', 'ics', 'all'] as const;
export type TrackProvider = (typeof TRACK_PROVIDERS)[number];

const EVENT_SET = new Set<string>(CONVERSION_EVENTS);
const PROVIDER_SET = new Set<string>(TRACK_PROVIDERS);

type UmamiClient = { track?: (event: string, data?: Record<string, string>) => void };

function umamiClient(): UmamiClient | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { umami?: UmamiClient }).umami;
}

export function trackConversion(
  event: ConversionEvent,
  data?: { provider?: string },
): void {
  if (!EVENT_SET.has(event)) return;
  const umami = umamiClient();
  if (typeof umami?.track !== 'function') return;

  const provider = data?.provider;
  const payload =
    provider && PROVIDER_SET.has(provider) ? { provider } : undefined;

  try {
    if (payload) umami.track(event, payload);
    else umami.track(event);
  } catch {
    // Analytics must never break the generator or the embed builder.
  }
}
