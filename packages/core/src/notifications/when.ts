import { type notify, toMillis } from "@tokuly/api";
import type { Waiting } from "../arrivals";
import { minuteClock } from "../format";

const DAY_MS = 86_400_000;

/** The section of the inbox an entry falls into, by the reader's calendar. */
export type DayBucket = "today" | "yesterday" | "week" | "earlier";

export function dayBucket(atMs: number, nowMs: number): DayBucket {
  const midnight = new Date(nowMs);
  midnight.setHours(0, 0, 0, 0);
  const today = midnight.getTime();
  if (atMs >= today) return "today";
  if (atMs >= today - DAY_MS) return "yesterday";
  if (atMs >= today - 6 * DAY_MS) return "week";
  return "earlier";
}

/**
 * The entries under their days, in the order they are shown. One that came again and waits to go on top
 * is still under the day it stood in.
 */
export function daysOf(
  entries: readonly notify.Notification[],
  waiting: Waiting<notify.Notification>,
  nowMs: number,
): { bucket: DayBucket; entries: notify.Notification[] }[] {
  const days: { bucket: DayBucket; entries: notify.Notification[] }[] = [];
  for (const entry of entries) {
    const { occurredAt } = waiting.get(entry.id)?.stood?.item ?? entry;
    const bucket = dayBucket(toMillis(occurredAt), nowMs);
    const last = days.at(-1);
    if (last?.bucket === bucket) last.entries.push(entry);
    else days.push({ bucket, entries: [entry] });
  }
  return days;
}

/** Minutes after midnight ⇄ the "HH:MM" of a time input. */
export function minutesToTime(minutes: number): string {
  const clamped = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return minuteClock(clamped);
}

export function timeToMinutes(time: string): number | null {
  const match = /^(\d{1,2}):(\d{2})/.exec(time);
  if (!match) return null;
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  return minutes >= 0 && minutes < 1440 ? minutes : null;
}
