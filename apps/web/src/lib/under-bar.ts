import type { RefCallback } from "react";
import { useTaken, useTakesRoom, useUrgent } from "./toast-room";

// Apart from `toast-room`, which every page loads: only what comes over a page needs this.

/** Where a page's or a viewer's bar ends. */
const BAR_END = "env(safe-area-inset-top) + 3.5rem";

/**
 * For what stays under the bar of what fills the screen, for as long as it lasts: no toast lies on it, and a call that
 * rings hangs under it.
 */
export function useStandsUnderBar<T extends HTMLElement>(): {
  ref: RefCallback<T>;
  style: { top: string };
} {
  return { ref: useUrgent<T>(), style: { top: `calc(${BAR_END} + 0.5rem)` } };
}

/**
 * For what is urgent wherever the person is and over whatever is open (a call that rings): `useUrgent`, and where it
 * hangs. That is where the bar of a page or a viewer ends, or under what is urgent there already, so that the way out
 * of what is open stays free, and a viewer's other buttons.
 */
export function useHangsUnderBar<T extends HTMLElement>(): {
  ref: RefCallback<T>;
  style: { top: string };
} {
  const { standing } = useTaken();
  return {
    ref: useTakesRoom("hanging"),
    style: { top: `calc(max(${BAR_END}, ${standing}px) + 0.5rem)` },
  };
}
