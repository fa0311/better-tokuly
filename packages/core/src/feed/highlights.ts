import { feed } from "@tokuly/api";
import { formatDate, parseDay, rangeMark } from "../format";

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

/** The first and the last day a recap counts: "2026/12/1 〜 2026/12/31", "12/1/2026 – 12/31/2026". */
export function recapDays(
  recap: Pick<feed.Recap, "startDate" | "endDate">,
  language: string,
): string {
  const day = (date: string) => formatDate(language, parseDay(date) ?? undefined, "dateNumeric");
  return `${day(recap.startDate)} ${rangeMark(language)} ${day(recap.endDate)}`;
}
