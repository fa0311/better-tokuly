import { minuteClock } from "@tokuly/core/format";
import { zonedDate, zonedTime } from "#/lib/account-time";

/** Minutes after midnight → "18:05", the value of a time input. */
export function clockOf(minute: number): string {
  return minuteClock(minute);
}

/** "18:05" → minutes after midnight; `null` for anything else. */
export function minuteOf(clock: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(clock);
  if (!match) return null;
  const minute = Number(match[1]) * 60 + Number(match[2]);
  return minute < 24 * 60 ? minute : null;
}

/** The date and time inputs' values for a moment, on the account's clock. */
export function inputsOf(ms: number, zone: string): { date: string; clock: string } {
  const { date, minute } = zonedTime(ms, zone);
  return { date, clock: clockOf(minute) };
}

/** The next full hour at least half an hour away: what the schedule form starts from. */
export function suggestedStart(now: number, zone: string): { date: string; clock: string } {
  const hour = 3_600_000;
  const start = Math.ceil((now + hour / 2) / hour) * hour;
  return { date: zonedDate(start, zone), clock: clockOf(zonedTime(start, zone).minute) };
}
