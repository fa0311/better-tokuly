import { shorts } from "@tokuly/api";

/** The counts a creator can chart by day, named as the `shorts` strings' `analytics.metric`. */
export const SHORT_DAILY_METRICS = [
  "views",
  "likes",
  "comments",
  "shares",
  "saves",
  "followersGained",
] as const;
export type ShortDailyMetric = (typeof SHORT_DAILY_METRICS)[number];

const { PlaybackSource } = shorts;

const SOURCE_KEYS: Partial<Record<shorts.PlaybackSource, string>> = {
  [PlaybackSource.FOR_YOU]: "forYou",
  [PlaybackSource.FOLLOWING]: "following",
  [PlaybackSource.FRIENDS]: "friends",
  [PlaybackSource.PROFILE]: "profile",
  [PlaybackSource.HASHTAG]: "hashtag",
  [PlaybackSource.SHARE_LINK]: "shareLink",
  [PlaybackSource.SOUND]: "sound",
  [PlaybackSource.SEARCH]: "search",
  [PlaybackSource.NOTIFICATION]: "notification",
};

/** Where viewers came from, as a key of the `shorts` strings' `analytics.source`. */
export const playbackSourceKey = (source: shorts.PlaybackSource): string =>
  SOURCE_KEYS[source] ?? "other";
