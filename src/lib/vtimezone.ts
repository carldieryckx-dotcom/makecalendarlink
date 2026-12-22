/**
 * VTIMEZONE blocks derived from Intl, so an .ics file that uses TZID also
 * carries the offset rules Outlook and other strict clients need.
 *
 * Transitions are emitted as explicit observances rather than yearly RRULEs.
 * Rules differ by country and by year; a scanned window around the event is
 * what the file actually has to get right.
 */

const HOUR = 3_600_000;
const MINUTE = 60_000;

const formatters = new Map<string, Intl.DateTimeFormat>();
const cache = new Map<string, string[]>();

function formatter(timeZone: string): Intl.DateTimeFormat {
  let dtf = formatters.get(timeZone);
  if (!dtf) {
    dtf = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    formatters.set(timeZone, dtf);
  }
  return dtf;
}

function offsetMs(instant: number, timeZone: string): number {
  const parts: Record<string, number> = {};
  for (const part of formatter(timeZone).formatToParts(new Date(instant))) {
    if (part.type !== 'literal') parts[part.type] = Number(part.value);
  }
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour % 24,
    parts.minute,
    parts.second,
  );
  return asUtc - instant;
}

function pad(n: number, len = 2): string {
  return String(n).padStart(len, '0');
}

/** `+0200` / `-0530` — the offset form RFC 5545 wants, not ISO `+02:00`. */
export function icsOffset(offset: number): string {
  const minutes = Math.round(offset / MINUTE);
  const sign = minutes < 0 ? '-' : '+';
  const abs = Math.abs(minutes);
  return `${sign}${pad(Math.floor(abs / 60))}${pad(abs % 60)}`;
}

/** Local wall time at `instant`, given the offset that was in force. */
function localStamp(instant: number, offset: number): string {
  const d = new Date(instant + offset);
  return (
    `${pad(d.getUTCFullYear(), 4)}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}`
  );
}

function zoneName(instant: number, timeZone: string): string {
  try {
    const name = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'short',
    })
      .formatToParts(new Date(instant))
      .find((part) => part.type === 'timeZoneName')?.value;
    if (!name) return '';
    return name.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,');
  } catch {
    return '';
  }
}

/** How far past the start a recurrence still needs correct offsets. */
export function vtimezoneHorizonYears(rrule: string | undefined): number {
  if (!rrule) return 2;
  const count = Number(/COUNT=(\d+)/.exec(rrule)?.[1] ?? 0);
  if (rrule.includes('FREQ=YEARLY')) return Math.min(30, (count || 15) + 1);
  if (rrule.includes('FREQ=MONTHLY')) return Math.min(20, Math.ceil((count || 60) / 12) + 1);
  if (rrule.includes('FREQ=WEEKLY')) return Math.min(15, Math.ceil((count || 104) / 52) + 1);
  return Math.min(8, Math.ceil((count || 400) / 365) + 1);
}

interface Observance {
  daylight: boolean;
  start: number;
  from: number;
  to: number;
}

/**
 * Observances covering `[startYear, endYear]`, including the offset already
 * in force at the start of the window.
 */
function observances(timeZone: string, startYear: number, endYear: number): Observance[] {
  const windowStart = Date.UTC(startYear, 0, 1);
  const windowEnd = Date.UTC(endYear, 11, 31, 23, 59);
  // Six hours catches every modern DST change. The exact minute is then found
  // by binary search, so the scan itself does not have to be fine-grained.
  const step = 6 * HOUR;

  let standard = offsetMs(windowStart, timeZone);
  for (let t = windowStart; t <= windowEnd; t += step) {
    standard = Math.min(standard, offsetMs(t, timeZone));
  }

  const found: Observance[] = [];
  let prev = offsetMs(windowStart, timeZone);
  let prevAt = windowStart;
  found.push({
    daylight: prev > standard,
    start: windowStart,
    from: prev,
    to: prev,
  });

  for (let t = windowStart + step; t <= windowEnd + step; t += step) {
    const sample = Math.min(t, windowEnd);
    const next = offsetMs(sample, timeZone);
    if (next === prev) {
      prevAt = sample;
      if (sample === windowEnd) break;
      continue;
    }

    let lo = prevAt;
    let hi = sample;
    while (hi - lo > MINUTE) {
      const mid = lo + Math.floor((hi - lo) / 2 / MINUTE) * MINUTE;
      if (offsetMs(mid, timeZone) === prev) lo = mid;
      else hi = mid;
    }

    found.push({
      daylight: next > standard,
      start: hi,
      from: prev,
      to: next,
    });
    prev = next;
    prevAt = sample;
    if (sample === windowEnd) break;
  }

  return found;
}

/** Lines of a VTIMEZONE component, without folding. Empty if the zone is unknown. */
export function buildVTimezone(
  timeZone: string,
  opts: { startYear: number; rrule?: string },
): string[] {
  const endYear = opts.startYear + vtimezoneHorizonYears(opts.rrule);
  const key = `${timeZone}|${opts.startYear}|${endYear}`;
  const cached = cache.get(key);
  if (cached) return cached;

  try {
    // Throws on an unknown zone; the caller then keeps the previous TZID-only file.
    offsetMs(Date.UTC(opts.startYear, 0, 1), timeZone);
  } catch {
    return [];
  }

  const rows = observances(timeZone, opts.startYear - 1, endYear);
  const lines = ['BEGIN:VTIMEZONE', `TZID:${timeZone}`];

  for (const row of rows) {
    // DTSTART is the local time in the offset that was ending, which is what
    // the observance onset is defined against.
    const onsetOffset = row.from;
    lines.push(row.daylight ? 'BEGIN:DAYLIGHT' : 'BEGIN:STANDARD');
    lines.push(`DTSTART:${localStamp(row.start, onsetOffset)}`);
    lines.push(`TZOFFSETFROM:${icsOffset(row.from)}`);
    lines.push(`TZOFFSETTO:${icsOffset(row.to)}`);
    const name = zoneName(row.start + (row.to === row.from ? 0 : MINUTE), timeZone);
    if (name) lines.push(`TZNAME:${name}`);
    lines.push(row.daylight ? 'END:DAYLIGHT' : 'END:STANDARD');
  }

  lines.push('END:VTIMEZONE');
  cache.set(key, lines);
  return lines;
}
