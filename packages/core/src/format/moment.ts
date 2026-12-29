/** A moment on the clock in `timeZone` (the account's), as people read it: `11/23(月) 21:00`. */
export function formatMoment(ms: number, language: string, timeZone: string): string {
  return new Date(ms).toLocaleString(language, {
    month: "numeric",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  });
}
