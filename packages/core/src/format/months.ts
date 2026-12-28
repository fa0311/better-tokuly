import { formatterLocale } from "@tokuly/i18n/language";
import {
  addMonths as addCalendarMonths,
  eachDayOfInterval,
  lightFormat,
  startOfWeek,
} from "date-fns";
import { formatDay, parseDay, shiftDay } from "./days";

/**
 * Calendar months as `YYYY-MM` (what the API's `YYYY-MM-DD` days begin with),
 * and a month laid out as the page every month grid draws.
 */

/** Six weeks: what the longest month takes, so every month's page is as tall. */
const PAGE_DAYS = 6 * 7;

/** `YYYY-MM` of a day. */
export function monthOf(day: string): string {
  return day.slice(0, 7);
}

/** A month as the two numbers the API's calendar requests ask for. */
export function yearAndMonth(month: string): { year: number; month: number } {
  return { year: Number(month.slice(0, 4)), month: Number(month.slice(5, 7)) };
}

export function addMonths(month: string, count: number): string {
  const first = parseDay(`${month}-01`);
  return first ? lightFormat(addCalendarMonths(first, count), "yyyy-MM") : month;
}

/**
 * The six weeks a month's page shows, Sunday first: every cell is a day, the ones
 * before the 1st and after the last belong to the neighbouring months.
 */
export function monthGrid(month: string): string[][] {
  const first = parseDay(`${month}-01`);
  if (!first) return [];
  const sunday = startOfWeek(first);
  const last = parseDay(shiftDay(formatDay(sunday), PAGE_DAYS - 1))!;
  const days = eachDayOfInterval({ start: sunday, end: last }).map(formatDay);
  return Array.from({ length: 6 }, (_, week) => days.slice(week * 7, week * 7 + 7));
}

/** "2026年12月" / "December 2026". */
export function formatMonth(month: string, language: string): string {
  const date = parseDay(`${month}-01`);
  return date
    ? new Intl.DateTimeFormat(formatterLocale(language, Intl.DateTimeFormat), {
        year: "numeric",
        month: "long",
      }).format(date)
    : month;
}

/** The seven weekday initials of a month page, Sunday first. */
export function weekdayLabels(language: string): string[] {
  const format = new Intl.DateTimeFormat(formatterLocale(language, Intl.DateTimeFormat), {
    weekday: "narrow",
  });
  // 2023-01-01 was a Sunday.
  return Array.from({ length: 7 }, (_, i) => format.format(new Date(2023, 0, 1 + i)));
}
