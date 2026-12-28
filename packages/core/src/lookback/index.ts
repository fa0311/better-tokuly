/**
 * ふりかえり: a person's own past, by the day. What each of its kinds is called and drawn with, and
 * the addresses it answers at. Everything in it is read through the domains' own calls (stories,
 * moments, vlogs, the history, plans, the log) and is only ever the caller's own.
 */
import { plans } from "@tokuly/api";

/** What a day of the past can hold, in the order a day tells it and the chips name it. */
export const LOOKBACK_KINDS = ["story", "moment", "vlog", "route", "visit", "plan", "log"] as const;
export type LookbackKind = (typeof LOOKBACK_KINDS)[number];

/** The page of one day (`YYYY-MM-DD`), in both apps. */
export const lookbackDay = (date: string): `/lookback/${string}` => `/lookback/${date}`;

/** The plans of one day (`YYYY-MM-DD`) out of its month's calendar, in the calendar's order. */
export const plansOfDay = (
  entries: readonly plans.CalendarEntry[] | undefined,
  date: string,
): plans.CalendarEntry[] =>
  (entries ?? []).filter(
    (entry) => entry.kind === plans.CalendarEntryKind.PLAN && entry.date === date,
  );
