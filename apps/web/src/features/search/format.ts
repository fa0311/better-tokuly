import { type Timestamp, toMillis } from "@tokuly/api";
import { ageOrDay, compactNumber, durationClock } from "@tokuly/core/format";
import type { i18n as I18n } from "i18next";

/** "3時間前" for the last week, a date ("11月3日", with the year once it differs) before that. */
export function ageLabel(i18n: I18n, timestamp: Timestamp | undefined, nowMs = Date.now()): string {
  const at = toMillis(timestamp);
  if (!at) return "";
  return ageOrDay(i18n, at, nowMs);
}

/** A playing time: "0:42", "12:05", "1:02:03". */
export function formatDuration(totalSeconds: number): string {
  return durationClock(Math.floor(totalSeconds));
}

/** 1284 → "1,284", 12,900 → "1.3万" / "12.9K": counters next to results. */
export function formatCount(language: string, value: number | bigint): string {
  return compactNumber(language, value);
}
