import { shorts } from "@tokuly/api";
import type { FeedEntry } from "./lists";

const { FeedReason } = shorts;

/** Why a short is in the feed: words of the app (`reason.<key>`, with the friend whose channel it is), or a hashtag. */
export type ShortReason =
  | { key: "repeat" | "following" | "trending" | "new" }
  | { key: "friend"; user: NonNullable<FeedEntry["friend"]> }
  | { hashtag: string };

/** What the line above the channel says of a short; nothing when there is nothing to say. */
export function reasonOf(
  entry: Pick<FeedEntry, "repeat" | "friend" | "reason" | "hashtag">,
): ShortReason | undefined {
  if (entry.repeat) return { key: "repeat" };
  if (entry.friend) return { key: "friend", user: entry.friend };
  switch (entry.reason) {
    case FeedReason.FOLLOWING:
      return { key: "following" };
    case FeedReason.HASHTAG:
      return entry.hashtag ? { hashtag: entry.hashtag } : undefined;
    case FeedReason.TRENDING:
      return { key: "trending" };
    case FeedReason.NEW:
      return { key: "new" };
    default:
      return undefined;
  }
}
