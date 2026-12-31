import { formatterLocale } from "@tokuly/i18n/language";
import distance from "@turf/distance";
import type { i18n as I18n } from "i18next";
import { formatDate, formatNearDate } from "./dates";
import { NO_BREAK } from "./no-break";
import { formatNumber } from "./numbers";

export { durationClock, minuteClock } from "./clock";
export {
  type DateShape,
  deviceTimeZone,
  formatClock,
  formatDate,
  formatMinute,
  formatNearDate,
  writes24Hours,
} from "./dates";
export { dayHeading } from "./day-heading";
export { dayWithTime } from "./day-time";
export { formatDay, groupByDay, parseDay, shiftDay } from "./days";
export { formatMoment } from "./moment";
export { compactNumber, formatNumber } from "./numbers";
export { openStart, rangeMark } from "./range";
export { type Remaining, remaining, remainingText } from "./remaining";
export { listed, quoted } from "./said";
export { typedCode, typedDigits } from "./typed";
export { formatUntil } from "./until";

const relativeFormats = new Map<string, Intl.RelativeTimeFormat>();

/** "3分前" / "3m ago": the language's narrow relative time (CLDR, through the runtime's Intl). */
export function relativeTime(
  language: string,
  value: number,
  unit: Intl.RelativeTimeFormatUnit,
): string {
  let format = relativeFormats.get(language);
  if (!format) {
    format = new Intl.RelativeTimeFormat(formatterLocale(language, Intl.RelativeTimeFormat), {
      style: "narrow",
    });
    relativeFormats.set(language, format);
  }
  return format.format(-value, unit);
}

/**
 * How long ago, in the language shown: "たった今" / "just now" within the
 * minute, then a compact age: "3分前", "5時間前", "2日前". A time a little
 * ahead (another clock) is "just now" too.
 */
export function compactAge(i18n: I18n, fromMs: number, nowMs = Date.now()): string {
  const seconds = Math.max(0, Math.floor((nowMs - fromMs) / 1000));
  if (seconds < 60) return i18n.t("time.justNow");
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return relativeTime(i18n.language, minutes, "minute");
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return relativeTime(i18n.language, hours, "hour");
  return relativeTime(i18n.language, Math.floor(hours / 24), "day");
}

/**
 * The age under a friend's pin on the map: "NOW" within 10 s, like the
 * original marker pill (a label of the pin's look, the same in every
 * language), then as `compactAge`. Nowhere else: on a note or a comment
 * "NOW" reads as English on a Japanese screen.
 */
export function pinAge(i18n: I18n, fromMs: number, nowMs = Date.now()): string {
  if (nowMs - fromMs <= 10_000) return i18n.t("time.now");
  return compactAge(i18n, fromMs, nowMs);
}

const WEEK_MS = 7 * 86_400_000;

/** How long ago for a week, then the day, with its year once it is not this one: for what was posted. */
export function ageOrDay(i18n: I18n, fromMs: number, nowMs = Date.now()): string {
  if (nowMs - fromMs < WEEK_MS) return compactAge(i18n, fromMs, nowMs);
  return formatNearDate(i18n.language, fromMs, "day", { now: nowMs });
}

const MONTH_MS = 30 * 86_400_000;

/** How long ago for a month, then the whole date: for a line of a talk, which is looked up long after. */
export function ageOrDate(i18n: I18n, fromMs: number, nowMs = Date.now()): string {
  if (nowMs - fromMs < MONTH_MS) return compactAge(i18n, fromMs, nowMs);
  return formatDate(i18n.language, fromMs, "dateWords");
}

/** A duration like "45分" / "3時間" / "2日" (ja) or "45m" / "3h" / "2d" (en). */
export function compactDuration(language: string, ms: number): string {
  const ja = language.startsWith("ja");
  const minutes = Math.max(1, Math.floor(ms / 60_000));
  if (minutes < 60) return ja ? `${minutes}分` : `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return ja ? `${hours}時間` : `${hours}h`;
  const days = Math.floor(hours / 24);
  return ja ? `${days}日` : `${days}d`;
}

/** Metres per second → whole km/h. */
export function kmh(speedMps: number): number {
  return Math.round(speedMps * 3.6);
}

export type DistanceUnit = "km" | "mi";

/**
 * A distance for humans: "850 m", "8.5 km", "8,546 km". The unit is the account's
 * (`distanceUnitOf` of `@tokuly/core/settings`), so it is always named, on the number's line.
 */
export function formatDistance(language: string, meters: number, unit: DistanceUnit): string {
  const write = (value: number) =>
    value < 10
      ? formatNumber(language, value, { decimals: 1, padded: true })
      : formatNumber(language, Math.round(value));
  if (unit === "mi") {
    const miles = meters / 1609.344;
    return miles < 0.1
      ? `${formatNumber(language, Math.round(meters * 3.28084))}${NO_BREAK}ft`
      : `${write(miles)}${NO_BREAK}mi`;
  }
  if (meters < 1000) return `${formatNumber(language, Math.round(meters / 10) * 10)}${NO_BREAK}m`;
  return `${write(meters / 1000)}${NO_BREAK}km`;
}

/** Great-circle distance in metres between two coordinates. */
export function distanceMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  return distance([a.lng, a.lat], [b.lng, b.lat], { units: "meters" });
}
export { graphemes } from "./graphemes";
export { addMonths, formatMonth, monthGrid, monthOf, weekdayLabels, yearAndMonth } from "./months";
export {
  DEFAULT_TIME_ZONE,
  shiftDate,
  untilNextDay,
  type ZonedTime,
  zonedDate,
  zonedMoment,
  zonedTime,
} from "./zoned";
