import { TZDate, tzOffset, tzScan } from "@date-fns/tz";
import { lightFormat } from "date-fns";
import { shiftDay } from "./days";

/**
 * Dates and times on a zone's clock, wherever the device is: the API's
 * calendar dates (`YYYY-MM-DD`) and times of day are in the account's time
 * zone (`identity.Me.timeZone`), not the device's. Each app reads the
 * account's zone and passes it in. The zone rules are `@date-fns/tz`'s.
 */

/** The zone accounts have until they change it (and the fallback for one the runtime does not know). */
export const DEFAULT_TIME_ZONE = "Asia/Tokyo";

const usable = new Map<string, string>();

/** `zone`, or the default zone when the runtime does not know it. */
function known(zone: string): string {
  let checked = usable.get(zone);
  if (checked === undefined) {
    checked = Number.isNaN(new TZDate(0, zone).getTime()) ? DEFAULT_TIME_ZONE : zone;
    usable.set(zone, checked);
  }
  return checked;
}

/** A moment as a zone's clock shows it. */
export interface ZonedTime {
  /** The calendar date, `YYYY-MM-DD`. */
  date: string;
  /** Minutes after the zone's midnight. */
  minute: number;
  second: number;
}

/** What the clock on the wall says in `zone` at the moment `ms` (epoch milliseconds). */
export function zonedTime(ms: number, zone: string): ZonedTime {
  const shown = new TZDate(ms, known(zone));
  return {
    date: lightFormat(shown, "yyyy-MM-dd"),
    minute: shown.getHours() * 60 + shown.getMinutes(),
    second: shown.getSeconds(),
  };
}

/** `HH:MM` on the clock in `zone` at the moment `ms`. */
export function zonedClock(ms: number, zone: string): string {
  return lightFormat(new TZDate(ms, known(zone)), "HH:mm");
}

/** The calendar date in `zone` at the moment `ms`. */
export function zonedDate(ms: number, zone: string): string {
  return zonedTime(ms, zone).date;
}

/**
 * The moment (epoch milliseconds) at which the clock in `zone` shows `date`
 * and `minute` after midnight. A time shown twice (the clocks went back) is
 * its first showing; a time a daylight-saving jump skips resolves to the
 * moment the jump happens.
 */
export function zonedMoment(date: string, minute: number, zone: string): number {
  const tz = known(zone);
  const [year = 1970, month = 1, day = 1] = date.split("-").map(Number);
  const moment = new TZDate(year, month - 1, day, 0, minute, tz).getTime();
  // What the clock was asked to show, with minutes past midnight carried into the date.
  const wanted = new Date(Date.UTC(year, month - 1, day, 0, minute));
  const shown = zonedTime(moment, tz);
  const skipped =
    shown.date !== wanted.toISOString().slice(0, 10) ||
    shown.minute !== wanted.getUTCHours() * 60 + wanted.getUTCMinutes();
  if (!skipped) return moment;
  // The clocks jumped over it: it resolves to the jump. `tzScan` finds the hour the jump falls in
  // (counting whole hours from the scan's start), `tzOffset` the minute.
  const dayBefore = Math.floor((moment - 86_400_000) / 3_600_000) * 3_600_000;
  const jump = tzScan(tz, { start: new Date(dayBefore), end: new Date(moment) })
    .filter((change) => change.change > 0)
    .at(-1);
  if (!jump) return moment;
  const after = tzOffset(tz, jump.date);
  let at = jump.date.getTime();
  while (tzOffset(tz, new Date(at - 60_000)) === after) at -= 60_000;
  return at;
}

/** Milliseconds from `ms` until the date changes in `zone`. */
export function untilNextDay(ms: number, zone: string): number {
  return Math.max(0, zonedMoment(shiftDate(zonedDate(ms, zone), 1), 0, zone) - ms);
}

/** The calendar day `days` after (or before) a `YYYY-MM-DD` date. */
export const shiftDate = shiftDay;
