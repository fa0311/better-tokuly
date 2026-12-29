/**
 * A day and a time of day (or a range that begins with one) that were written apart, as `dayWeekdayTime` writes
 * them together: "12月26日(土) 15:30", "Sat, Dec 26, 3:30 PM".
 */
export const dayWithTime = (language: string, day: string, time: string): string =>
  `${day}${language.startsWith("ja") ? "" : ","} ${time}`;
