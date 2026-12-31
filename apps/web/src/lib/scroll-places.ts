import type { ParsedLocation } from "@tanstack/react-router";

/**
 * How far each page of the history was scrolled is the router's to keep: in memory, and in `sessionStorage` as the
 * document goes. It has no way to drop them, so after a sign-out they are kept under other names, and those of
 * before are neither found nor written down.
 */
const STORED = "tsr-scroll-restoration-v1_3";

let signedOut = 0;
const mark = () => (signedOut ? `after ${signedOut} ` : "");

/** The name a page's places are kept under (`getScrollRestorationKey` of the router): its own until a sign-out. */
export const placesKey = (location: ParsedLocation) =>
  mark() + (location.state.__TSR_key || location.href);

/** As the document goes, after the router wrote down all it has: what is since the sign-out stays, by its own name. */
function writeOwn(): void {
  try {
    const all = JSON.parse(sessionStorage.getItem(STORED) ?? "{}") as Record<string, unknown>;
    const own = Object.entries(all).flatMap(([key, places]) =>
      key.startsWith(mark()) ? [[key.slice(mark().length), places]] : [],
    );
    sessionStorage.setItem(STORED, JSON.stringify(Object.fromEntries(own)));
  } catch {
    // Storage that cannot be read holds nothing.
  }
}

/** Forgets how far the pages of the account that left were scrolled. */
export function forgetPlaces(): void {
  if (!signedOut) window.addEventListener("pagehide", writeOwn);
  signedOut += 1;
  try {
    window.sessionStorage.removeItem(STORED);
  } catch {
    // As above.
  }
}
