import { type Timestamp, toDate } from "@tokuly/api";
import { compactNumber, formatDate as dateText, formatNumber } from "@tokuly/core/format";

/** "2026/11/22 14:05": the timestamp format of every console table. */
export function formatDateTime(language: string, timestamp: Timestamp | Date | undefined): string {
  const date = timestamp instanceof Date ? timestamp : toDate(timestamp);
  if (!date) return "—";
  return dateText(language, date, "dateTimeDigits");
}

export function formatDate(language: string, timestamp: Timestamp | Date | undefined): string {
  const date = timestamp instanceof Date ? timestamp : toDate(timestamp);
  if (!date) return "—";
  return dateText(language, date, "dateWords");
}

/** Whole numbers with grouping; the API sends counters as 64-bit integers. */
export function formatCount(language: string, value: bigint | number): string {
  return formatNumber(language, value);
}

/** 1,284 / 12.9K / 4.2M: for tiles where the exact figure is in the tooltip or table. */
export function formatCompact(language: string, value: bigint | number): string {
  return compactNumber(language, value);
}

/** The moment a `datetime-local` value names, or `undefined` when it is empty or malformed. */
export function fromLocalInput(value: string): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
