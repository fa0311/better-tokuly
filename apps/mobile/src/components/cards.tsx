import { tilesAcross, useLayout } from "#/lib/layout";

/** Half the space between two cards, and what the list's own edge adds to a card's: 16 in all. */
const HALF = 8;

/**
 * A `FlashList` of cards, one across on a phone and more as soon as each stays `least` wide, as the
 * web's grids: `list` goes on the list, `CARD` on each card's box, `EDGE` on what is above the cards
 * and has an edge of its own. `picture` is how wide a card is inside its box.
 */
export function useCards(least: number) {
  const inside = useLayout().width - 2 * HALF;
  const columns = tilesAcross(inside, { phone: 1, tile: least });
  return {
    list: { numColumns: columns, contentContainerStyle: { paddingHorizontal: HALF } },
    picture: inside / columns - 2 * HALF,
  };
}

export const CARD = "px-2";
export const EDGE = "-mx-2";
