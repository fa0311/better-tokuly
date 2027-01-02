import { moments, toMillis } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { dayWithTime, durationClock, formatDate } from "../format";
import { parseDay, shiftDay } from "../format/days";
import type { VlogHour } from "./vlog";

/**
 * How late a moment was posted: 「時間内！」 within the window, otherwise
 * 「3時間遅れ」 (minutes under an hour, rounded up so a late moment never
 * reads as on time).
 */
export function latenessText(i18n: I18n, lateSeconds: number | bigint): string {
  const seconds = Number(lateSeconds);
  if (seconds <= 0) return i18n.t("moments:lateness.onTime");
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 60) return i18n.t("moments:lateness.minutes", { count: minutes });
  return i18n.t("moments:lateness.hours", { count: Math.floor(minutes / 60) });
}

/** What is left of the window as `m:ss`, the second rounded up (`0:00` only once it is over). */
export function countdownText(leftMs: number): string {
  return durationClock(Math.ceil(leftMs / 1000));
}

/** A moment's `YYYY-MM-DD` day in words ("2026年11月23日", "November 23, 2026"); the text itself when it is not a day. */
export function momentDayLabel(date: string, language: string): string {
  const day = parseDay(date);
  return day ? formatDate(language, day, "dateLong") : date;
}

/** The time of day a vlog was posted at, in the reader's own writing of it. */
export function vlogTime({ postedAt }: Pick<moments.Vlog, "postedAt">, language: string): string {
  return postedAt ? formatDate(language, toMillis(postedAt), "time") : "";
}

/** What stands on a vlog's film, as a camera stamps it there. */
export interface VlogStamp {
  /** "14:32" / "2:32 PM" */
  time: string;
  /** Its owner's day: "1月2日(土)" / "Sat, January 2" */
  day: string;
  /** The place's name; empty where there is none, or none for this viewer. */
  place: string;
}

export function vlogStamp(
  vlog: Pick<moments.Vlog, "date" | "postedAt" | "where">,
  language: string,
): VlogStamp {
  const day = parseDay(vlog.date);
  return {
    time: vlogTime(vlog, language),
    day: day ? formatDate(language, day, "dayLongWeekday") : vlog.date,
    place: vlog.where?.placeName ?? "",
  };
}

/** The day of vlogs as a heading: きょう, きのう, else its date. `today` is the account's. */
function vlogDayLabel(i18n: I18n, date: string, today: string): string {
  if (date === today) return i18n.t("moments:vlog.today");
  if (date === shiftDay(today, -1)) return i18n.t("moments:vlog.yesterday");
  return momentDayLabel(date, i18n.language);
}

/** The heading of an hour's vlogs: 「14時」/ "2 PM", with its day where hours of several days are listed. */
export function vlogHourLabel(
  i18n: I18n,
  { date, hour }: Pick<VlogHour, "date" | "hour">,
  today?: string,
): string {
  const time = formatDate(i18n.language, hour * 3_600_000, "hour", "UTC");
  return today ? dayWithTime(i18n.language, vlogDayLabel(i18n, date, today), time) : time;
}

const VLOG_AUDIENCES = {
  [moments.VlogAudience.UNSPECIFIED]: undefined,
  [moments.VlogAudience.FRIENDS]: "audience:who.friends.label",
  [moments.VlogAudience.CLOSE_FRIENDS]: "audience:who.closeFriends.label",
  [moments.VlogAudience.CIRCLE]: "audience:who.circle.label",
  [moments.VlogAudience.GROUP]: "audience:who.group.label",
} as const;

/** When a vlog was posted and, on one's own, who sees it. */
export function vlogWhen(
  i18n: I18n,
  vlog: Pick<moments.Vlog, "date" | "postedAt" | "mine" | "audience">,
): string {
  const { language } = i18n;
  const when = dayWithTime(language, momentDayLabel(vlog.date, language), vlogTime(vlog, language));
  const audience = vlog.mine && VLOG_AUDIENCES[vlog.audience];
  return audience ? `${when} · ${i18n.t(audience)}` : when;
}
