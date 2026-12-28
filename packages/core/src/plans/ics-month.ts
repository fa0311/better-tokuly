import type { QueryClient } from "@tanstack/query-core";
import { plans, toDate } from "@tokuly/api";
import type { ClientSource } from "../query";
import { localized } from "../quest/text";
import { calendarKindOf, entryTitle } from "./calendar";
import { type IcsEvent, planIcsEvent } from "./ics-event";
import { planQueries } from "./queries";

/**
 * The UID of an entry in a calendar file: one per item, whatever day it is
 * on, so an item that was moved replaces itself when the file is imported
 * again. Only what comes back on other days carries its day: a birthday
 * (every year) and the milestones of one counter (100 days, a year...).
 */
export function entryUid(entry: plans.CalendarEntry): string {
  switch (entry.kind) {
    case plans.CalendarEntryKind.PLAN:
      // The same UID the plan page writes ("add to calendar").
      return `plan-${entry.refId}`;
    case plans.CalendarEntryKind.POLL_DEADLINE:
      return `poll-${entry.refId}`;
    case plans.CalendarEntryKind.COUNTDOWN:
      return `countdown-${entry.refId}`;
    case plans.CalendarEntryKind.ANNIVERSARY:
      return `anniversary-${entry.refId}-${entry.date}`;
    default:
      return `birthday-${entry.user?.id ?? "unknown"}-${entry.date}`;
  }
}

/**
 * The plans of a month's entries, by their ID: an entry only knows when a plan starts, the plan
 * itself has its end, place and notes. One that cannot be read is left out, and written from its
 * entry.
 */
export async function monthPlans(
  queryClient: QueryClient,
  client: ClientSource<typeof plans.PlanService>,
  entries: plans.CalendarEntry[],
): Promise<Map<string, plans.Plan>> {
  const ids = new Set(
    entries
      .filter((entry) => entry.kind === plans.CalendarEntryKind.PLAN && entry.refId)
      .map((entry) => entry.refId),
  );
  const loaded = await Promise.all(
    [...ids].map((id) =>
      queryClient
        .fetchQuery({ ...planQueries.plan(client, id), staleTime: 30_000 })
        .catch(() => null),
    ),
  );
  return new Map(loaded.flatMap((plan) => (plan ? [[plan.id, plan] as const] : [])));
}

/**
 * A month's entries as calendar-file events. A plan found in `plansById` is
 * written from the plan itself — with its end, its place and its notes,
 * exactly as its own page exports it; the calendar entry alone only knows
 * when it starts.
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
      start: toDate(entry.startAt),
      description: (entry.title && localized(entry.label, language)) || undefined,
      url,
    };
  });
}
