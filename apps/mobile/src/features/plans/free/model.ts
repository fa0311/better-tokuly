import { fromDate, plans, toDate, toMillis } from "@tokuly/api";
import { compactDuration } from "@tokuly/core/format";
import { formatDay, formatTime, type PlanDraft, todayYmd, ymd } from "@tokuly/core/plans";
import type { TFunction } from "i18next";

/** The status is running at `now` (the server's `free_now` is as old as the response). */
export function isRunning(status: plans.FreeStatus, now: number): boolean {
  return toMillis(status.startsAt) <= now;
}

/** The window has run out: the status is gone, even if nothing said so. */
export function hasEnded(status: plans.FreeStatus, now: number): boolean {
  return toMillis(status.endsAt) <= now;
}

/** A time of day on the zone's clock, with the day in front when it is not today: "18:00" / "11月28日(土) 0:00". */
export function clock(date: Date, language: string, zone: string, now: number): string {
  const time = formatTime(date, language, zone);
  const today = todayYmd(zone, new Date(now));
  const day = ymd(date, zone);
  return day === today ? time : `${formatDay(day, language, today)} ${time}`;
}

/** "18:00まで" while it runs, "土曜 0:00から" before it starts. */
export function whenText(
  status: plans.FreeStatus,
  now: number,
  language: string,
  zone: string,
  t: TFunction<"plans">,
): string {
  const [start, end] = [toDate(status.startsAt), toDate(status.endsAt)];
  if (!start || !end) return "";
  return isRunning(status, now)
    ? t("free.until", { time: clock(end, language, zone, now) })
    : t("free.from", { time: clock(start, language, zone, now) });
}

/** "あと2時間で自動で消えるよ": every status says that it ends by itself. */
export function expiryText(
  status: plans.FreeStatus,
  now: number,
  language: string,
  t: TFunction<"plans">,
): string {
  return t("free.expiresIn", {
    duration: compactDuration(language, Math.max(0, toMillis(status.endsAt) - now)),
  });
}

/** The short badge of a friend: "今ひま", or when it starts. */
export function badgeText(
  status: plans.FreeStatus,
  now: number,
  language: string,
  zone: string,
  t: TFunction<"plans">,
): string {
  const start = toDate(status.startsAt);
  return isRunning(status, now) || !start
    ? t("free.nowBadge")
    : t("free.from", { time: clock(start, language, zone, now) });
}

/** Who sees the viewer's own status, in words. */
export function audienceText(status: plans.FreeStatus, t: TFunction<"plans">): string {
  if (status.audience === plans.FreeAudience.BEST_FRIENDS) return t("free.audience.best");
  if (status.audience === plans.FreeAudience.CHOSEN)
    return t("free.audience.chosenCount", { count: status.chosen.length });
  return t("free.audience.friends");
}

/**
 * A plan for the two, from a friend's status: used when the server's own
 * draft (which comes with the answer to "あそぼ!") is not at hand.
 */
export function draftFromStatus(status: plans.FreeStatus, now: number): PlanDraft {
  const start = toDate(status.startsAt);
  const startAt = start && start.getTime() > now ? start : undefined;
  return {
    inviteeIds: status.user ? [status.user.id] : [],
    // "To be decided" unless the window still lies ahead.
    time: startAt
      ? ({
          start: { case: "startAt", value: fromDate(startAt) },
          end: { case: undefined },
          timeZone: "",
        } as plans.PlanTime)
      : undefined,
    place: status.areaName
      ? ({ name: status.areaName, placeId: "", address: "" } as plans.PlanPlace)
      : undefined,
  };
}
