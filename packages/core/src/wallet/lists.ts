import { differenceInCalendarDays } from "date-fns";

/** Whole days between the local day of `date` and the local day of `now` (0 = today, 1 = yesterday). */
export function daysAgo(date: Date, now: Date): number {
  return differenceInCalendarDays(now, date);
}

/** Rows of an infinite list, without the duplicates that a row pushed live can cause on the next page. */
export function uniqueById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}
