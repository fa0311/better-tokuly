import { video } from "@tokuly/api";
import type { i18n as I18n } from "i18next";

/** What the creator's numbers of videos and shorts share between the apps: periods, names, spans. */

/** The periods a creator can look at, in days up to today. */
export const ANALYTICS_RANGES = [7, 28, 90] as const;
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number];

const { TrafficSource } = video;

const TRAFFIC_SOURCE_KEYS: Partial<Record<video.TrafficSource, string>> = {
  [TrafficSource.DIRECT]: "direct",
  [TrafficSource.HOME]: "home",
  [TrafficSource.SUBSCRIPTIONS]: "subscriptions",
  [TrafficSource.TRENDING]: "trending",
  [TrafficSource.RELATED]: "related",
  [TrafficSource.SEARCH]: "search",
  [TrafficSource.CHANNEL]: "channel",
  [TrafficSource.PLAYLIST]: "playlist",
  [TrafficSource.NOTIFICATION]: "notification",
  [TrafficSource.FRIENDS]: "friends",
  [TrafficSource.WATCH_PARTY]: "watchParty",
  [TrafficSource.EXTERNAL]: "external",
  [TrafficSource.HISTORY]: "history",
};

/** Where viewers came from, as a key of the `video` strings' `traffic`. */
export const trafficSourceKey = (source: video.TrafficSource): string =>
  TRAFFIC_SOURCE_KEYS[source] ?? "other";

/** Watch time for analytics: `42秒`, `12分`, `3.4時間`. */
export function formatWatchTime(i18n: I18n, seconds: number): string {
  const span = (unit: string, value: string) => i18n.t(`watchTime.${unit}`, { ns: "video", value });
  if (seconds < 60) return span("seconds", String(Math.round(seconds)));
  if (seconds < 3600) return span("minutes", String(Math.round(seconds / 60)));
  const hours = seconds / 3600;
  return span(
    "hours",
    hours < 100 ? hours.toFixed(1) : Math.round(hours).toLocaleString(i18n.language),
  );
}
