import type { i18n as I18n } from "i18next";
import { formatNearDate, minuteClock, shiftDate, zonedMoment, zonedTime } from "../format";

/**
 * When a room is planned for, on the account's clock: "今日 18:00", "あした 9:30",
 * "12月3日(木) 20:00", with the year in another one. `today` is the account's date.
 */
export function roomWhen(i18n: I18n, ms: number, zone: string, today: string): string {
  const { date, minute } = zonedTime(ms, zone);
  const time = minuteClock(minute, "H:mm");
  if (date === today) return i18n.t("spaces:when.today", { time });
  if (date === shiftDate(today, 1)) return i18n.t("spaces:when.tomorrow", { time });
  const now = zonedMoment(today, 0, zone);
  return `${formatNearDate(i18n.language, ms, "dayWeekday", { now, zone })} ${time}`;
}
