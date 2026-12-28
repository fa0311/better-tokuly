import { plans, toDate } from "@tokuly/api";
import { monthOf } from "../format/months";
import { localized } from "../quest/text";
import type { ColorName } from "../tokens";
import { addDays } from "./dates";

/** What a kind of calendar entry is drawn with: its emoji (when the entry has none), its colour, its name's key. */
export interface CalendarKind {
  key:
    | "plan"
    | "event"
    | "exam"
    | "assignment"
    | "room"
    | "stream"
    | "poll"
    | "countdown"
    | "anniversary"
    | "birthday";
  emoji: string;
  color: ColorName;
}

const KINDS = {
  [plans.CalendarEntryKind.PLAN]: { key: "plan", emoji: "📅", color: "brand" },
  [plans.CalendarEntryKind.POLL_DEADLINE]: { key: "poll", emoji: "🗳️", color: "sky" },
  [plans.CalendarEntryKind.COUNTDOWN]: { key: "countdown", emoji: "⏳", color: "sun" },
  [plans.CalendarEntryKind.ANNIVERSARY]: { key: "anniversary", emoji: "💞", color: "pink" },
  [plans.CalendarEntryKind.BIRTHDAY]: { key: "birthday", emoji: "🎂", color: "coral" },
  [plans.CalendarEntryKind.EVENT]: { key: "event", emoji: "🎪", color: "mint" },
  [plans.CalendarEntryKind.EXAM]: { key: "exam", emoji: "📝", color: "ink" },
  [plans.CalendarEntryKind.ASSIGNMENT]: { key: "assignment", emoji: "📚", color: "lime" },
  [plans.CalendarEntryKind.ROOM]: { key: "room", emoji: "🎙️", color: "cobalt" },
  [plans.CalendarEntryKind.STREAM]: { key: "stream", emoji: "📺", color: "live" },
} as const satisfies Record<
  Exclude<plans.CalendarEntryKind, plans.CalendarEntryKind.UNSPECIFIED>,
  CalendarKind
>;

/** Every kind, in the order the chips that filter the calendar stand in. */
export const CALENDAR_KINDS: readonly CalendarKind[] = [
  KINDS[plans.CalendarEntryKind.PLAN],
  KINDS[plans.CalendarEntryKind.EVENT],
  KINDS[plans.CalendarEntryKind.EXAM],
  KINDS[plans.CalendarEntryKind.ASSIGNMENT],
  KINDS[plans.CalendarEntryKind.ROOM],
  KINDS[plans.CalendarEntryKind.STREAM],
  KINDS[plans.CalendarEntryKind.POLL_DEADLINE],
  KINDS[plans.CalendarEntryKind.COUNTDOWN],
  KINDS[plans.CalendarEntryKind.ANNIVERSARY],
  KINDS[plans.CalendarEntryKind.BIRTHDAY],
];

export function calendarKindOf(entry: plans.CalendarEntry): CalendarKind {
  return (KINDS as Record<number, CalendarKind>)[entry.kind] ?? KINDS[plans.CalendarEntryKind.PLAN];
}

/** The kinds chosen by their chips; none chosen shows them all. */
export type ChosenKinds = readonly CalendarKind["key"][];

/** The choice after a chip was pressed: its kind joins it, or leaves it. */
export function toggleKind(chosen: ChosenKinds, key: CalendarKind["key"]): ChosenKinds {
  return chosen.includes(key) ? chosen.filter((other) => other !== key) : [...chosen, key];
}

/** The entries of the chosen kinds. */
export function entriesOfKinds(
  entries: plans.CalendarEntry[],
  chosen: ChosenKinds,
): plans.CalendarEntry[] {
  return chosen.length === 0
    ? entries
    : entries.filter((entry) => chosen.includes(calendarKindOf(entry).key));
}

/** What an entry is called: its own title, or the server's description of it ("〇〇の誕生日"). */
export function entryTitle(entry: plans.CalendarEntry, language: string): string {
  return entry.title || localized(entry.label, language);
}

/**
 * The entries of `month` (`YYYY-MM`) by their day (`YYYY-MM-DD`), each day's in the server's order.
 * One that lasts several days is on each of them, as far as they are in the month.
 */
export function entriesByDay(
  entries: plans.CalendarEntry[],
  month: string,
): Map<string, plans.CalendarEntry[]> {
  const byDay = new Map<string, plans.CalendarEntry[]>();
  for (const entry of entries) {
    const last = entry.endDate || entry.date;
    // Days written this way are in the order of their text.
    const first = entry.date < `${month}-01` && entry.endDate ? `${month}-01` : entry.date;
    for (let day = first; day <= last && monthOf(day) === month; day = addDays(day, 1))
      byDay.set(day, [...(byDay.get(day) ?? []), entry]);
  }
  return byDay;
}

/** The dots under a day: one for each kind on it, three at most. */
export function dotsOfDay(entries: plans.CalendarEntry[]): CalendarKind[] {
  return [...new Set(entries.map(calendarKindOf))].slice(0, 3);
}

/**
 * What an entry's row says of its time on `day`: when it starts, on the day it does, and until which
 * day it goes on, where it is on several. Neither: all day.
 */
export function entryTimes(
  entry: plans.CalendarEntry,
  day: string,
): { start: Date | undefined; until: string | undefined } {
  return {
    start: day === entry.date ? toDate(entry.startAt) : undefined,
    until: entry.endDate || undefined,
  };
}
