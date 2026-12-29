/** When something that goes on for a while ends: "15:30" today, "11月23日 15:30" on another day. */
export function formatUntil(untilMs: number, nowMs: number, language: string): string {
  const until = new Date(untilMs);
  const sameDay = until.toDateString() === new Date(nowMs).toDateString();
  return sameDay
    ? until.toLocaleTimeString(language, { hour: "2-digit", minute: "2-digit" })
    : until.toLocaleString(language, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}
