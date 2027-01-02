import type { AnyRouter, ParsedLocation } from "@tanstack/react-router";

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

/**
 * Whether the router puts a page it has drawn in its place (`scrollRestoration` of the router). One the server drew is
 * in its place before its code runs (the router's script in the document), and the person may have scrolled it since:
 * until they go to another page, it stays where they have it. A page the code draws (`ssr` of its route) is put in its place
 * as it appears. TanStack Router has this rule itself from the release after 1.172.1 (TanStack/router#9416): with it,
 * this goes, and `scrollRestoration` is `true` again.
 */
export function pagePlacing() {
  let router: AnyRouter | undefined;
  let left = false;
  return {
    /** `scrollRestoration` of the router. On the server it says that the document carries the router's script. */
    places: (): boolean =>
      !router ||
      left ||
      router.state.matches.some(({ ssr }) => ssr === false || ssr === "data-only"),
    /** Called in the browser, once the router is made. */
    follow(made: AnyRouter): void {
      router = made;
      made.subscribe("onBeforeNavigate", ({ fromLocation, toLocation }) => {
        if (fromLocation && placesKey(fromLocation) !== placesKey(toLocation)) left = true;
      });
    },
  };
}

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
