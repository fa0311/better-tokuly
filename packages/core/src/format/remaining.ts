import type { TFunction } from "i18next";

/** A span of time in its two largest sensible units, for "あと…" lines. */
export interface Remaining {
  unit: "days" | "hours" | "minutes";
  count: number;
}

/** How long is left until `untilMs`, rounded the way a countdown is read: "あと2日", "あと5時間", "あと12分". */
export function remaining(untilMs: number, nowMs: number): Remaining {
  const minutes = Math.max(0, Math.ceil((untilMs - nowMs) / 60_000));
  if (minutes >= 48 * 60) return { unit: "days", count: Math.floor(minutes / (24 * 60)) };
  if (minutes >= 60) return { unit: "hours", count: Math.floor(minutes / 60) };
  return { unit: "minutes", count: minutes };
}

/** The same in words: "あと5時間". `t` of the `common` strings. */
export function remainingText(t: TFunction<"common">, untilMs: number, nowMs: number): string {
  const { unit, count } = remaining(untilMs, nowMs);
  return t(`remaining.${unit}`, { count });
}
