import { feed } from "@tokuly/api";

const EMOJI: Partial<Record<feed.RecapHighlightType, string>> = {
  [feed.RecapHighlightType.TOTAL_ACTIVITY]: "📚",
  [feed.RecapHighlightType.TOP_KIND]: "🏆",
  [feed.RecapHighlightType.MOST_BUMPED_FRIEND]: "👊",
  [feed.RecapHighlightType.NEW_FRIENDS]: "🤝",
  [feed.RecapHighlightType.PLACES]: "📍",
  [feed.RecapHighlightType.REGIONS]: "🗺️",
  [feed.RecapHighlightType.BUSIEST_DAY]: "🔥",
};

/** The emoji over a highlight of the week; one a newer server names has a general one. */
export const highlightEmoji = (type: feed.RecapHighlightType): string => EMOJI[type] ?? "✨";
