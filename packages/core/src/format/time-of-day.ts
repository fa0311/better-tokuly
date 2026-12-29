/** The time of day in `timeZone`, as people read it: `21:00`. */
export function timeOfDay(ms: number, language: string, timeZone: string): string {
  return new Date(ms).toLocaleTimeString(language, {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
  });
}
