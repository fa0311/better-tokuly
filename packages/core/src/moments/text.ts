import { moments, toMillis } from "@tokuly/api";
import { formatterLocale } from "@tokuly/i18n/language";
import type { i18n as I18n } from "i18next";
import { durationClock } from "../format";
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
  return day
    ? new Intl.DateTimeFormat(formatterLocale(language, Intl.DateTimeFormat), {
        dateStyle: "long",
      }).format(day)
    : date;
}

/** The time of day a vlog was posted at, in the reader's own writing of it. */
export function vlogTime({ postedAt }: Pick<moments.Vlog, "postedAt">, language: string): string {
  if (!postedAt) return "";
  return new Intl.DateTimeFormat(formatterLocale(language, Intl.DateTimeFormat), {
    timeStyle: "short",
  }).format(new Date(toMillis(postedAt)));
}

/** The day of vlogs as a heading: きょう, きのう, else its date. `today` is the account's. */
export function vlogDayLabel(i18n: I18n, date: string, today: string): string {
  if (date === today) return i18n.t("moments:vlog.today");
  if (date === shiftDay(today, -1)) return i18n.t("moments:vlog.yesterday");
  return momentDayLabel(date, i18n.language);
}

/** The heading of an hour's vlogs: 「14時」, with its day where hours of several days are listed. */
export function vlogHourLabel(
  i18n: I18n,
  { date, hour }: Pick<VlogHour, "date" | "hour">,
  today?: string,
): string {
  const time = i18n.t("moments:vlog.hour", { hour });
  return today ? `${vlogDayLabel(i18n, date, today)} ${time}` : time;
}

const VLOG_AUDIENCES = {
  [moments.VlogAudience.UNSPECIFIED]: undefined,
  [moments.VlogAudience.FRIENDS]: "moments:vlog.review.audienceFriends",
  [moments.VlogAudience.CLOSE_FRIENDS]: "moments:vlog.review.audienceCloseFriends",
  [moments.VlogAudience.CIRCLE]: "moments:vlog.review.circle",
  [moments.VlogAudience.GROUP]: "moments:vlog.review.group",
} as const;

/** When a vlog was posted and, on one's own, who sees it. */
export function vlogWhen(
  i18n: I18n,
  vlog: Pick<moments.Vlog, "date" | "postedAt" | "mine" | "audience">,
): string {
  const when = `${momentDayLabel(vlog.date, i18n.language)} ${vlogTime(vlog, i18n.language)}`;
  const audience = vlog.mine && VLOG_AUDIENCES[vlog.audience];
  return audience ? `${when} · ${i18n.t(audience)}` : when;
}
