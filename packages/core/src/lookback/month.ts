import { type common, type feed, type geo, type moments, type notes, plans } from "@tokuly/api";
import { monthOf, zonedMoment } from "../format";
import { entriesByDay } from "../plans";
import { spanStart } from "../span";
import { LOOKBACK_KINDS, type LookbackKind } from "./address";
import { type RecapSearch, recapPeriod, recapSpan, recapStart, shiftRecap } from "./recap";

/** What the domains answered of one month, each as far as it was read. */
export interface PastMonth {
  stories?: readonly notes.StoryDay[];
  moments?: readonly moments.CalendarDay[];
  vlogs?: readonly moments.VlogDay[];
  /** The days of the history: how far, how many visits. */
  outings?: readonly geo.DaySummary[];
  plans?: readonly plans.CalendarEntry[];
  /** The log's entries counted by day (the month's recap). */
  log?: readonly feed.RecapDay[];
}

/** The plans among what a month's calendar holds. */
const plansOf = (entries: readonly plans.CalendarEntry[] | undefined) =>
  (entries ?? []).filter((entry) => entry.kind === plans.CalendarEntryKind.PLAN);

/**
 * The plans of one day (`YYYY-MM-DD`) out of its month's calendar, in the calendar's order; one of
 * several days is on each.
 */
export const plansOfDay = (
  entries: readonly plans.CalendarEntry[] | undefined,
  date: string,
): plans.CalendarEntry[] => entriesByDay(plansOf(entries), monthOf(date)).get(date) ?? [];

/** One day of the past and what it holds. */
export interface PastDay {
  date: string;
  /** In the order of `LOOKBACK_KINDS`; never empty. */
  kinds: LookbackKind[];
  story?: notes.StoryDay;
  moment?: moments.CalendarDay;
  vlog?: moments.VlogDay;
  outing?: geo.DaySummary;
  plans: plans.CalendarEntry[];
  /** How many entries the log has. */
  log: number;
}

/**
 * The days of `month` (`YYYY-MM`) up to `today` that hold something, newest first; with `kind`,
 * those that hold that.
 */
export function pastDays(
  month: string,
  today: string,
  read: PastMonth,
  kind?: LookbackKind,
): PastDay[] {
  const by = <T extends { date: string }>(days: readonly T[] | undefined) =>
    new Map((days ?? []).map((day) => [day.date, day]));
  const stories = by(read.stories);
  const own = by(read.moments);
  const vlogs = by(read.vlogs);
  const outings = by(read.outings);
  const log = by(read.log);
  const planned = entriesByDay(plansOf(read.plans), month);
  const dates = new Set([
    ...stories.keys(),
    ...own.keys(),
    ...vlogs.keys(),
    ...outings.keys(),
    ...log.keys(),
    ...planned.keys(),
  ]);
  return [...dates]
    .filter((date) => monthOf(date) === month && date <= today)
    .sort((a, b) => b.localeCompare(a))
    .map((date) => {
      const day = {
        date,
        story: stories.get(date),
        moment: own.get(date),
        vlog: vlogs.get(date),
        outing: outings.get(date),
        plans: planned.get(date) ?? [],
        log: log.get(date)?.count ?? 0,
      };
      const holds: Record<LookbackKind, boolean> = {
        story: Boolean(day.story),
        moment: Boolean(day.moment),
        vlog: Boolean(day.vlog),
        // A day kept for its memo or a visit alone went no way; new footprints were walked to.
        route: (day.outing?.distanceMeters ?? 0) >= 1 || (day.outing?.newCellCount ?? 0) > 0,
        visit: (day.outing?.visitCount ?? 0) > 0,
        plan: day.plans.length > 0,
        log: day.log > 0,
      };
      return { ...day, kinds: LOOKBACK_KINDS.filter((one) => holds[one]) };
    })
    .filter((day) =>
      kind ? day.kinds.includes(kind) : day.kinds.length > 0 || day.outing?.hasMemo,
    );
}

/** The picture a day is shown by: of the kind chosen, else the first it has. */
export function pastPicture(day: PastDay, kind?: LookbackKind): common.Image | undefined {
  const pictures: Partial<Record<LookbackKind, common.Image | undefined>> = {
    moment: day.moment?.back,
    story: day.story?.cover,
    vlog: day.vlog?.poster,
    route: day.outing?.thumbnail,
    visit: day.outing?.thumbnail,
  };
  return kind
    ? pictures[kind]
    : (pictures.moment ?? pictures.story ?? pictures.vlog ?? pictures.route);
}

/**
 * What the corner of a day says: of one kind how many, or that the moment was on time, of all of
 * them that a memo was written.
 */
export function pastCorner(day: PastDay, kind?: LookbackKind): number | "⚡" | "📝" | undefined {
  if (kind === "moment") return Number(day.moment?.lateSeconds) <= 0 ? "⚡" : undefined;
  if (kind === "route" || !kind) return day.outing?.hasMemo ? "📝" : undefined;
  const count = {
    story: day.story?.storyCount ?? 0,
    vlog: day.vlog?.count ?? 0,
    visit: day.outing?.visitCount ?? 0,
    plan: day.plans.length,
    log: day.log,
  }[kind];
  return count > 1 ? count : undefined;
}

/** The stretch of time a `p` of the recap's numbers is about, on `zone`'s clock; all of time is no bounds. */
export function recapRange(
  p: RecapSearch["p"],
  today: string,
  zone: string,
): { from?: Date; to?: Date } {
  const midnight = (date: string) => new Date(zonedMoment(date, 0, zone));
  const span = recapSpan(p);
  if (span === "all") return {};
  if (span) return { from: midnight(spanStart(span, today)) };
  const period = recapPeriod(p, today);
  return { from: midnight(recapStart(period)), to: midnight(recapStart(shiftRecap(period, 1))) };
}
