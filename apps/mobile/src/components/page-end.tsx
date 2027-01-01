import { useContext, useState } from "react";
import { View } from "react-native";
import { create } from "zustand";
import { ScreenInsets } from "#/components/full-screen-modal";
import { ScrollViewContext } from "#/components/scroll-view";
import { InFrame } from "#/components/stands-on-top";

/** Between what floats over a page and what it stands over. */
export const UNDER = 8;
/** Between the bottom of a page and what stands there over it: its tab bar, its composer, the controls of a room. */
export const ABOVE_BOTTOM_BARS = 76;

/** How high what floats over the foot of the page in front is: the small player, and over it a card that waits. */
export const useAfloat = create<{ player: number; card: number }>(() => ({ player: 0, card: 0 }));

/**
 * At the end of what scrolls on a page: as much room as what floats over its foot takes, so that its last line can be
 * scrolled out from under it. It stays once it was there, for as long as the page is open: at the end of the page too,
 * nothing moves as the card goes.
 */
export function PageEnd() {
  const onScreen = useContext(InFrame) !== null;
  const aboveTabs = useContext(ScreenInsets) !== null;
  const across = Boolean(useContext(ScrollViewContext)?.horizontal);
  const taken = useAfloat(
    ({ player, card }) => (player && player + UNDER) + (card && card + UNDER),
  );
  const room = taken && taken + (aboveTabs ? 0 : ABOVE_BOTTOM_BARS);
  const [kept, setKept] = useState(room);
  if (room > kept) setKept(room);
  const height = Math.max(room, kept);
  if (!onScreen || across || height === 0) return null;
  return <View testID="page-end" style={{ height }} />;
}
