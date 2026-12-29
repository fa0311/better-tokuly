import { formatNearDate } from "./dates";

/** "今日" / "昨日" / "11月20日(金)", with the year once it is not this one: over a day of a list. */
export function dayHeading(
  date: Date,
  language: string,
  words: { today: string; yesterday: string },
  now = new Date(),
): string {
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (same(date, now)) return words.today;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (same(date, yesterday)) return words.yesterday;
  return formatNearDate(language, date, "dayLongWeekday", { now });
}
