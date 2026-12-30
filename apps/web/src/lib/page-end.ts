import { useSyncExternalStore } from "react";

/**
 * Room at the end of every page for a card that floats over its foot (`look.css`): what the card lies on
 * can be scrolled out from under it. The page does not move when the card comes, and not when it goes
 * either: room that is in view then stays until the page is scrolled out of it.
 */

/** What a page leaves free below its last control: the bar at the foot of a phone (the tabs, or the box of a talk), the margin of a wide page. */
const LEFT_FREE = { phone: 72, wide: 40 };
const SCROLLERS = "[data-scroll-restoration-id]";

let room = 0;
let wanted = 0;
const listeners = new Set<() => void>();

/** Says how far up from the bottom edge the card reaches, in pixels (0: there is none). */
export function roomAtPageEnd(reach: number): void {
  const free = window.innerWidth < 768 ? LEFT_FREE.phone : LEFT_FREE.wide;
  wanted = Math.max(0, reach - free);
  settle();
}

function settle(): void {
  // Taking away what a page is scrolled into would move it.
  const less = room - wanted;
  const waits =
    less > 0 &&
    [...document.querySelectorAll(SCROLLERS)].some(
      ({ scrollTop, scrollHeight, clientHeight }) =>
        scrollTop > Math.max(0, scrollHeight - less - clientHeight),
    );
  if (waits) document.addEventListener("scroll", settle, { capture: true, passive: true });
  else document.removeEventListener("scroll", settle, { capture: true });
  if (waits || less === 0) return;
  room = wanted;
  const { style, dataset } = document.documentElement;
  if (room > 0) {
    dataset.pageEnd = "";
    style.setProperty("--page-end", `${room}px`);
  } else {
    delete dataset.pageEnd;
    style.removeProperty("--page-end");
  }
  for (const listener of listeners) listener();
}

/** The room at the end of every page now: who has scrolled to within it is at the end. */
export function usePageEnd(): number {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => room,
    () => 0,
  );
}
