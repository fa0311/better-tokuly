import { formatDate } from "./dates";

/** When something that goes on for a while ends: "15:30" today, "11月23日 15:30" on another day. */
export function formatUntil(untilMs: number, nowMs: number, language: string): string {
  const sameDay = new Date(untilMs).toDateString() === new Date(nowMs).toDateString();
  return formatDate(language, untilMs, sameDay ? "time" : "dayTime");
}
