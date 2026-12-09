import { useSyncExternalStore } from "react";

/** Whether a CSS media query matches right now (false while rendering on the server). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * Wider than a phone (Tailwind's `sm`): overlays are a centred dialog or a panel next to their
 * trigger instead of a sheet from the bottom.
 */
export const useWideScreen = () => useMediaQuery("(min-width: 640px)");
