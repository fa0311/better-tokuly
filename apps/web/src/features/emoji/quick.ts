import { quickEmoji } from "@tokuly/core/emoji";
import { useDeck, useRecentEmoji } from "./api";

/** A message and a story take one Unicode emoji as a reaction, no `:shortcode:`. */
const takes = (emoji: string) => emoji !== "" && !emoji.startsWith(":");

/**
 * The Unicode emoji to offer in one tap, beside the whole picker: the
 * viewer's deck first (`quickEmoji`), with the ones they gave among them.
 * `undefined` until the deck is read: the row keeps its places until then
 * (`QUICK_COUNT`).
 */
export function useQuickEmoji(selected: readonly string[] = []): string[] | undefined {
  const deck = useDeck();
  const recent = useRecentEmoji();
  if (deck.isPending || recent.isPending) return undefined;
  return quickEmoji({ selected, deck: deck.data?.items, recent: recent.data, takes });
}
