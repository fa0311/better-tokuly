import { type Timestamp, toMillis } from "@tokuly/api";
import { ageOrDay, compactNumber, durationClock } from "@tokuly/core/format";
import i18n from "#/lib/i18n";

/** "3時間前" for the last week, a date ("11月3日", with the year once it differs) before that. */
export function ageLabel(timestamp: Timestamp | undefined, nowMs = Date.now()): string {
  const at = toMillis(timestamp);
  if (!at) return "";
  return ageOrDay(i18n, at, nowMs);
}

/** A playing time: "0:42", "12:05", "1:02:03". */
export function formatDuration(totalSeconds: number): string {
  return durationClock(Math.floor(totalSeconds));
}

/** 1284 → "1,284", 12,900 → "1.3万" / "12.9K": counters next to results. */
export function formatCount(value: number | bigint): string {
  return compactNumber(i18n.language, value);
}
