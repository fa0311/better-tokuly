import { coverScreen, isLookedAt, screenCovered, watchCover } from "@tokuly/core/attention";
import { useEffect, useSyncExternalStore } from "react";
import { useAppActive } from "./app-state";
import { useScreenInFront } from "./screen-in-front";

/** Whether the person is looking at the screen this is in (`isLookedAt`): what is read, and who "has it open", goes by it. */
export function useLookedAt(): boolean {
  return isLookedAt({
    appInUse: useAppActive(),
    inFront: useScreenInFront(),
    covered: useSyncExternalStore(watchCover, screenCovered),
  });
}

/**
 * While `covering`, what this draws hides the whole screen. One that belongs to a screen further back hides
 * nothing: Android takes its window away with that screen.
 */
export function useCoversScreen(covering: boolean): void {
  const covers = useScreenInFront() && covering;
  useEffect(() => (covers ? coverScreen() : undefined), [covers]);
}
