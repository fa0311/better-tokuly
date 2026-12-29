import { isLookedAt, screenCovered, watchCover } from "@tokuly/core/attention";
import { useSyncExternalStore } from "react";
import { useOnScreenInDeck } from "#/seams/deck";

function watchTab(changed: () => void): () => void {
  document.addEventListener("visibilitychange", changed);
  return () => document.removeEventListener("visibilitychange", changed);
}

/** Whether the person is looking at the page this is in (`isLookedAt`): what is read, and who "has it open", goes by it. */
export function useLookedAt(): boolean {
  return isLookedAt({
    appInUse: useSyncExternalStore(
      watchTab,
      () => document.visibilityState === "visible",
      () => false,
    ),
    inFront: useOnScreenInDeck(),
    covered: useSyncExternalStore(watchCover, screenCovered, screenCovered),
  });
}
