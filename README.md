# MakeCalendarLink

Free, open source add to calendar links for Google Calendar, Outlook, Office 365, Yahoo and Apple Calendar. No account, no event cap, no watermark.

**Live demo:** [https://makecalendarlink.com/](https://makecalendarlink.com/)

Fill in an event once. Get working links, an email-safe HTML snippet, a shareable event page, and a drop-in JavaScript widget. Timed `.ics` files include a `VTIMEZONE` block so Outlook keeps the hour you typed.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/carldieryckx-dotcom/makecalendarlink)

## Why this exists

Hosted add to calendar tools charge for RSVPs, feeds and editable events. Most people who search for an "add to calendar button" need five correctly formatted URLs. This project does that part properly and stays out of the way.

## Features

- Google Calendar, Outlook.com, Outlook 365, Yahoo and Apple / `.ics`
- Correct timezones: local wall time plus the IANA zone, not UTC labelled as GMT+00:00
- Exclusive all-day end dates, the off-by-one that most hand-rolled generators miss
- `.ics` with CRLF endings, 75-octet folding, escaping, a stable UID and `VTIMEZONE`
- HTML snippet that survives Gmail, Outlook and newsletter builders
- Embeddable widget with optional "Made with MakeCalendarLink" credit
- Optional cookieless click counting
- Keyless JSON API and a dependency-free TypeScript core
- Self-hostable on Cloudflare Workers, including the free tier

## MakeCalendarLink vs AddEvent vs Calndr

| | MakeCalendarLink | AddEvent | Calndr / AddCal |
| --- | --- | --- | --- |
| Price for core links | Free | Free tier with caps, paid plans above | Free plan, 10 new events / month |
| Account required | No | Yes | Yes |
| Event limit | None | Capped on free tiers | 10 / month on the free plan |
| Open source | Yes, MIT | No | No |
| `.ics` with `VTIMEZONE` | Yes | Hosted | Hosted |
| Embeddable widget | Yes | Yes | Yes |
| Self-host on Cloudflare | Yes | No | No |
| RSVP, tickets, editable events | No | Yes | Yes |

Calndr.link rebranded to AddCal. Plan limits change; check the vendor before you decide. Use a hosted tool when you need RSVPs or to edit an event after the link is sent. Use this when you need the links.

Full write-ups: [vs AddEvent](https://makecalendarlink.com/vs-addevent/) and [vs Calndr](https://makecalendarlink.com/vs-calndr/).

## Quick start

```bash
git clone https://github.com/carldieryckx-dotcom/makecalendarlink
cd makecalendarlink
npm install
npm run dev
```

Open http://localhost:4321.

## Self-hosting on Cloudflare

```bash
npx wrangler login
npm run deploy
```

Click counting needs a D1 database. Everything else works without one:

```bash
npx wrangler d1 create makecalendarlink   # paste the id into wrangler.jsonc
npm run db:migrate
npm run deploy
```

A GitHub Actions workflow deploys `main` when `CLOUDFLARE_API_TOKEN` is set. Until that secret exists, the workflow still runs tests and the build, then skips deploy.

Full walkthrough, including a domain: [DEPLOY.md](./DEPLOY.md).

## Making it yours

Everything brand-specific is in one file, `src/config.ts`:

```ts
export const SITE = {
  name: 'MakeCalendarLink',
  url: 'https://makecalendarlink.com',
  tagline: '...',
  repo: 'https://github.com/carldieryckx-dotcom/makecalendarlink',
  email: 'hello@makecalendarlink.com',
  fallbackTimeZone: 'Europe/Brussels',
};
```

Change those, then update `site` in `astro.config.mjs`, the sitemap host in `public/robots.txt`, and `name` in `wrangler.jsonc`. A test asserts the first three stay in sync, so `npm test` will tell you if you miss one.

## Using the core in your own project

`src/lib/` has no dependencies and runs in the browser, in Node and on Cloudflare Workers. Copy the directory into your project:

```ts
import { buildLinks, buildIcs } from './lib';

const event = {
  title: 'Q4 product webinar',
  start: '2026-09-10T14:00',     // wall-clock time, not UTC
  end: '2026-09-10T15:00',
  timeZone: 'Europe/Brussels',   // IANA zone
  location: 'https://meet.example.com/abc',
  description: 'A 45 minute session.',
};

buildLinks(event);
// { google: '...', outlook: '...', office365: '...', yahoo: '...' }

buildIcs(event);
// 'BEGIN:VCALENDAR\r\n...'
```

There is also a keyless HTTP API at `/api/links` if you would rather not vendor the code. See `/api` on the running site.

## The embed widget

```html
<div data-add-to-calendar
     data-title="Q4 product webinar"
     data-start="2026-09-10T14:00"
     data-end="2026-09-10T15:00"
     data-timezone="Europe/Brussels"></div>

<script src="https://makecalendarlink.com/embed.js" async defer></script>
```

Around 4 KB gzipped, no dependencies, renders in a shadow root so host CSS cannot reach it. A small "Made with MakeCalendarLink" credit is on by default. Set `data-attribution="false"` to omit it. Full attribute list on the `/embed/` page.

## What this gets right

Three things that most hand-rolled generators get wrong, each covered by tests:

**Google timezones.** Sending UTC timestamps together with a `ctz` parameter makes Google Calendar label the event `GMT+00:00`. This sends local wall time plus the zone, which is the combination Google actually wants.

**Exclusive all-day end dates.** An event running 10 to 12 September needs an end of the 13th, in Google, Outlook, Yahoo and iCalendar alike. Off-by-one here is the most common bug in this space.

**iCalendar mechanics.** CRLF line endings, folding at 75 octets, escaping commas and semicolons, a stable UID so a second download updates rather than duplicates.

## Project layout

```
src/
  config.ts            brand and domain, the only file you must edit
  lib/
    time.ts            timezone maths on Intl alone, no date library
    event.ts           event shape, normalisation, validation
    links.ts           per-provider URL builders
    ics.ts             iCalendar generation
    encode.ts          URL-safe event payload and the analytics key
    output.ts          HTML snippet, widget snippet, tracked links
    analytics.ts       D1 click counting and stats queries
    umami.ts           privacy-safe conversion events
    runtime.ts         Cloudflare bindings, the only Workers-only module
  components/          Generator, FAQ
  scripts/generator.ts browser logic for the generator page
  data/                guide and use-case content for the SEO pages
  pages/
    index.astro        the generator
    how-to/[slug]      one guide per provider
    for/[slug]         one page per use case
    vs-addevent.astro  comparison with hosted AddEvent-style tools
    vs-calndr.astro    comparison with Calndr / AddCal
    api/               JSON API and .ics endpoint
    go/[provider].ts   tracked redirect
    stats/[key].astro  click dashboard
    e/[data].astro     shareable event page
widget/embed.ts        standalone widget, built to public/embed.js
schema.sql             D1 tables for click counting
```

## Tests

```bash
npm test
npm run typecheck
```

Suites cover URL and iCalendar output, the widget in jsdom, sitemap canonicals, embed attribution, Umami conversion events, and a contract check that the generator markup still matches the ids its script looks up.

## Privacy

The core feature sends nothing to the server. With click counting on, one row is written per click: event key, provider, timestamp, two-letter country, referring hostname. No IP addresses, no user agents, no cookies.

Page views on this site are counted with cookieless Umami Cloud analytics in the EU. Conversion events count actions such as copying a link. They never include event titles, dates or other text you typed. The embeddable widget script does not include the tracker, so other websites that load the button are not tracked.

## Contributing

Bug reports and pull requests welcome. If you are fixing a provider URL format, please add a test that pins the exact parameter you changed — those formats drift, and the tests are the only thing that catches it.

## Licence

MIT. Do what you like with it.
