import { formatNearDate } from "./dates";

/** A moment on the clock in `timeZone` (the account's), as people read it: `11/23(月) 21:00`, with its year in another one. */
export function formatMoment(ms: number, language: string, timeZone: string): string {
  return formatNearDate(language, ms, "dayNumericWeekdayTime", { zone: timeZone });
}
