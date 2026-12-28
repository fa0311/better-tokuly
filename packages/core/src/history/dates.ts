import { shiftDate, zonedMoment } from "../format";
import { parseDay } from "../format/days";

/**
 * Calendar days of the history, as `YYYY-MM-DD` strings on the account's
 * calendar (its time zone — the same zone the requests name, so "today"
 * means the same on the screen and on the server, wherever the device is).
 * Each app passes the account's zone.
 */

export { formatDay, parseDay, shiftDay } from "../format/days";

/** The moments a day begins and ends (the start of the next day) in `zone`, the account's. */
export function dayRange(date: string, zone: string): { from: Date; to: Date } | null {
  if (!parseDay(date)) return null;
  return {
    from: new Date(zonedMoment(date, 0, zone)),
    to: new Date(zonedMoment(shiftDate(date, 1), 0, zone)),
  };
}
