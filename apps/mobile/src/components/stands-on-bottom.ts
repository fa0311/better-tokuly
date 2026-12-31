import { type RefObject, useEffect, useId } from "react";
import type { HostInstance } from "react-native";
import { create } from "zustand";

/** Where what stands on the bottom of the app's own window begins, by who says so. */
const useBottoms = create<{ tops: Record<string, number> }>(() => ({ tops: {} }));

/**
 * For a card that stands on the bottom of a screen (the map's), `on` while its screen is in front: where it
 * leaves no room for several toasts they lie behind each other. Give what comes back to the `onLayout` of
 * the view in `ref`.
 */
export function useStandsOnBottom(ref: RefObject<HostInstance | null>, on: boolean): () => void {
  const id = useId();
  const tell = () =>
    ref.current?.measureInWindow((_x, y, _width, height) => {
      if (height > 0) useBottoms.setState(({ tops }) => ({ tops: { ...tops, [id]: y } }));
    });
  useEffect(() => {
    if (!on) return;
    tell();
    return () => useBottoms.setState(({ tops: { [id]: _gone, ...tops } }) => ({ tops }));
  }, [id, on]);
  return () => on && tell();
}

/** Where what stands on the bottom of the page in front begins. */
export const useFloor = () => useBottoms(({ tops }) => Math.min(...Object.values(tops)));
