import type { TFunction } from "i18next";
import type { FeedContext } from "./search";

/** What the bar over a short opened from a list says: the list it is played in. */
export function feedTitle(t: TFunction<"shorts">, context: FeedContext): string {
  switch (context.kind) {
    case "channel":
      return `@${context.key}`;
    case "hashtag":
      return `#${context.key}`;
    case "user":
      return t("profile.title");
    case "forYou":
    case "following":
    case "friends":
      return t(`tabs.${context.kind}`);
    default:
      return t(`bar.title.${context.kind}`);
  }
}
