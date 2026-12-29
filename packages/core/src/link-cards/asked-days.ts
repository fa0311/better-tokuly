import { type engagement, toDate } from "@tokuly/api";
import { formatNearDate } from "../format/dates";
import { parseDay } from "../format/days";
import { zonedDate } from "../format/zoned";

/**
 * The days a date poll asks about, on the account's clock (`zone`) and in order: "1月4日(日) · 1月9日(金)".
 * The year stands once, at the first day that is in another one than the day before it (or than today). A day asked at
 * several times stands once; the times are on the poll's page.
 */
export function askedDays(
  asked: engagement.AskedDates,
  language: string,
  zone: string,
  now: Date = new Date(),
): string {
  const days = new Set(
    asked.dates.map(({ start }) => {
      if (start.case === "date") return start.value;
      const moment = start.case === "startAt" ? toDate(start.value) : undefined;
      return moment ? zonedDate(moment.getTime(), zone) : "";
    }),
  );
  let before = parseDay(zonedDate(now.getTime(), zone)) ?? undefined;
  const said: string[] = [];
  for (const day of days) {
    const date = parseDay(day);
    if (!date) continue;
    said.push(formatNearDate(language, date, "dayWeekday", { now: before }));
    before = date;
  }
  return said.join(" · ");
}
