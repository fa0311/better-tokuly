import type { i18n as I18n } from "i18next";
import { formatDate, formatNearDate, shiftDate, zonedMoment, zonedTime } from "../format";

/**
 * When a room is planned for, on the account's clock: "今日 18:00", "あした 9:30",
 * "12月3日(木) 20:00" ("Today, 6:00 PM", "Thu, Dec 3, 8:00 PM"), with the year in another one. `today` is the account's date.
 */
export function roomWhen(i18n: I18n, ms: number, zone: string, today: string): string {
  const { date } = zonedTime(ms, zone);
  const time = formatDate(i18n.language, ms, "time", zone);
  if (date === today) return i18n.t("spaces:when.today", { time });
  if (date === shiftDate(today, 1)) return i18n.t("spaces:when.tomorrow", { time });
  const now = zonedMoment(today, 0, zone);
  return formatNearDate(i18n.language, ms, "dayWeekdayTime", { now, zone });
}
