import { useSyncExternalStore } from "react";

/** The deck needs this much room: on narrower screens (phones) the app stays as it is. */
export const WIDE_ENOUGH = "(min-width: 1024px)";

function subscribeToWidth(notify: () => void): () => void {
  const media = window.matchMedia(WIDE_ENOUGH);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

/** Whether the screen is wide enough for the deck right now. */
export function useWideEnough(): boolean {
  return useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(WIDE_ENOUGH).matches,
    () => false,
  );
}
