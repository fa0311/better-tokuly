import { plans, toDate } from "@tokuly/api";
import { calendarKindOf, entryTitle, planIcsEvent } from "@tokuly/core/plans";
import { localized } from "../countdown/model";
import type { IcsEvent } from "../ics";

/**
 * The UID of an entry in a calendar file: one per item, whatever day it is
 * on, so an item that was moved replaces itself when the file is imported
 * again. Only what comes back on other days carries its day: a birthday
 * (every year) and the milestones of one counter (100 days, a year...).
 */
export function entryUid(entry: plans.CalendarEntry): string {
  switch (entry.kind) {
    case plans.CalendarEntryKind.BIRTHDAY:
      return `birthday-${entry.user?.id ?? "unknown"}-${entry.date}`;
    case plans.CalendarEntryKind.ANNIVERSARY:
      return `anniversary-${entry.refId}-${entry.date}`;
    default:
      // A plan's is the one its own page writes ("add to calendar").
      return `${calendarKindOf(entry).key}-${entry.refId}`;
  }
}

/**
 * A month's entries as calendar-file events. A plan found in `plansById` is
 * written from the plan itself — with its end, its place and its notes,
 * exactly as its own page exports it; the calendar entry alone only knows
 * when it is.
 */
export function calendarIcsEvents(
  entries: plans.CalendarEntry[],
  plansById: ReadonlyMap<string, plans.Plan>,
  language: string,
  origin: string,
): IcsEvent[] {
  return entries.map((entry) => {
    const url = entry.path ? `${origin}${entry.path}` : undefined;
    const plan =
      entry.kind === plans.CalendarEntryKind.PLAN ? plansById.get(entry.refId) : undefined;
    if (plan) return planIcsEvent(plan, url ?? `${origin}/plans/${plan.id}`);
    return {
      uid: entryUid(entry),
      title: `${entry.emoji || calendarKindOf(entry).emoji} ${entryTitle(entry, language)}`.trim(),
      date: entry.startAt ? undefined : entry.date,
      endDate: entry.startAt ? undefined : entry.endDate || undefined,
      start: toDate(entry.startAt),
      end: toDate(entry.endAt),
      description: (entry.title && localized(entry.label, language)) || undefined,
      url,
    };
  });
}
