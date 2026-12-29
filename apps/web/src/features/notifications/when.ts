import { formatWhen as formatWhenIn } from "@tokuly/core/notifications";
import i18n from "#/lib/i18n";

export {
  type DayBucket,
  dayBucket,
  minutesToTime,
  timeToMinutes,
} from "@tokuly/core/notifications";

/** "3分前" for the last week, then the date ("11月3日", with the year once it differs). */
export function formatWhen(atMs: number, nowMs: number): string {
  return formatWhenIn(i18n, atMs, nowMs);
}
