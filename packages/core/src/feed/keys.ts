import type { feed } from "@tokuly/api";

/** Query keys of the feed domain (the activity log, recaps). */
export const feedKeys = {
  all: ["feed"] as const,
  activity: ["feed", "activity"] as const,
  mine: (kindPrefix: string) => ["feed", "activity", "mine", kindPrefix] as const,
  /** The caller's own log of one day (`YYYY-MM-DD`) on `zone`'s clock. */
  day: (date: string, zone: string) => ["feed", "activity", "day", date, zone] as const,
  friends: (kindPrefix: string) => ["feed", "activity", "friends", kindPrefix] as const,
  user: (userId: string) => ["feed", "activity", "user", userId] as const,
  preferences: ["feed", "preferences"] as const,
  recap: (period: feed.RecapPeriod, anchorDate: string) =>
    ["feed", "recap", period, anchorDate] as const,
};
