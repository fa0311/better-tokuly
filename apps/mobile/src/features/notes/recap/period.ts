import { feed } from "@tokuly/api";
import { lightFormat } from "date-fns";

/** The month or the year a recap is about. */
export interface Period {
  period: feed.RecapPeriod;
  year: number;
  /** 1–12; 0 for a year. */
  month: number;
}

/**
 * The period of `/recap?p=…`, as the web reads it: `2026-10` is a month, `2026` a year; without
 * it, or with anything else, this month.
 */
export function parsePeriod(p: string | undefined, now = new Date()): Period {
  const month = p?.match(/^(\d{4})-(0[1-9]|1[0-2])$/);
  if (month)
    return { period: feed.RecapPeriod.MONTH, year: Number(month[1]), month: Number(month[2]) };
  if (p && /^\d{4}$/.test(p) && Number(p) >= 2000)
    return { period: feed.RecapPeriod.YEAR, year: Number(p), month: 0 };
  return { period: feed.RecapPeriod.MONTH, year: now.getFullYear(), month: now.getMonth() + 1 };
}

/** The `p` of a period; none for this month, which is where `/recap` opens. */
export function periodParam(period: Period, now = new Date()): string | undefined {
  if (!period.month) return String(period.year);
  if (isCurrent(period, now)) return undefined;
  return lightFormat(new Date(period.year, period.month - 1), "yyyy-MM");
}

/** The first day of the period, which is what the server is asked for. */
export const anchorDate = (period: Period): string =>
  lightFormat(new Date(period.year, (period.month || 1) - 1, 1), "yyyy-MM-dd");

/** The period `delta` months, or years, away. */
export function shift(period: Period, delta: number): Period {
  if (!period.month) return { ...period, year: period.year + delta };
  const index = period.year * 12 + (period.month - 1) + delta;
  return { ...period, year: Math.floor(index / 12), month: (index % 12) + 1 };
}

/** This month, or this year: there is nothing after it. */
export function isCurrent(period: Period, now = new Date()): boolean {
  return (
    period.year === now.getFullYear() && (!period.month || period.month === now.getMonth() + 1)
  );
}

/** The other kind of period around the same time: a year's month is this month, or its December. */
export function toKind(period: Period, kind: "month" | "year", now = new Date()): Period {
  if (kind === "year") return { period: feed.RecapPeriod.YEAR, year: period.year, month: 0 };
  return {
    period: feed.RecapPeriod.MONTH,
    year: period.year,
    month: period.year === now.getFullYear() ? now.getMonth() + 1 : 12,
  };
}
