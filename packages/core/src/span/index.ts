import { formatDate } from "../format";
import { shiftDay } from "../format/days";

/**
 * The spans numbers about one's own things are read over: the days up to today, twelve months, or all of
 * it. Every page with such numbers offers these, under the names of `common:span`, and leaves out only
 * what its server does not give.
 */
export const SPANS = ["7d", "30d", "90d", "12m", "all"] as const;
export type Span = (typeof SPANS)[number];

/** For numbers the server counts over a year at most. */
export const SPANS_OF_A_YEAR = ["7d", "30d", "90d", "12m"] as const satisfies readonly Span[];
export type SpanOfAYear = (typeof SPANS_OF_A_YEAR)[number];

/** For numbers the server counts over ninety days at most. */
export const SPANS_OF_DAYS = ["7d", "30d", "90d"] as const satisfies readonly Span[];
export type SpanOfDays = (typeof SPANS_OF_DAYS)[number];

/** What a page opens on. */
export const DEFAULT_SPAN = "30d";

/** The days of a span that is counted in days. */
export const daysOf = (span: SpanOfDays): number => Number.parseInt(span, 10);

/** The first day (`YYYY-MM-DD`) of a span that ends `today`; twelve months are whole months, this one the last. */
export function spanStart(span: Exclude<Span, "all">, today: string): string {
  if (span !== "12m") return shiftDay(today, 1 - daysOf(span));
  const [year, month] = today.split("-").map(Number) as [number, number];
  return month === 12 ? `${year}-01-01` : `${year - 1}-${String(month + 1).padStart(2, "0")}-01`;
}

/**
 * The first and the last day of a report's span that ends `today`: the day of the account's calendar, which
 * is the one the server counts by, not the device's.
 */
export const spanDays = (
  span: Exclude<Span, "all">,
  today: string,
): { startDate: string; endDate: string } => ({
  startDate: spanStart(span, today),
  endDate: today,
});

/** A day (`YYYY-MM-DD`) of a report as its charts name it: short under the axis, whole where it is read out. */
export function reportDay(day: string, language: string): { label: string; longLabel: string } {
  const date = new Date(`${day}T00:00:00Z`);
  return {
    label: formatDate(language, date, "dayNumeric", "UTC"),
    longLabel: formatDate(language, date, "dayLongWeekday", "UTC"),
  };
}
