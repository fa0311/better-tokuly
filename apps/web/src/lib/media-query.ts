import { useState, useSyncExternalStore } from "react";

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

/**
 * A pointer that hovers and a keyboard at hand: shortcuts are worth advertising, and quick actions
 * appear next to a thing instead of in a sheet.
 */
export const useHasKeyboard = () => useMediaQuery(HAS_KEYBOARD);
const HAS_KEYBOARD = "(hover: hover) and (pointer: fine)";
/** The same, asked once: by a handler. */
export const hasKeyboard = () => window.matchMedia(HAS_KEYBOARD).matches;

/**
 * Whether an overlay is drawn in its wide-screen form: decided as it opens and kept until it
 * closes. Its two forms are two component trees, so changing form while open would throw away what
 * was typed or chosen in it (a phone rotated, a window resized across `sm`); it keeps the form it
 * opened in, and the next opening takes the form of the width then.
 */
export function useWideWhileOpen(open: boolean): boolean {
  const wide = useWideScreen();
  const [kept, setKept] = useState(wide);
  if (!open && kept !== wide) setKept(wide);
  return open ? kept : wide;
}
