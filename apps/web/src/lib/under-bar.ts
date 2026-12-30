import type { RefCallback } from "react";
import { useTaken, useTakesRoom, useUrgent } from "./toast-room";

// Apart from `toast-room`, which every page loads: only what comes over a page needs this.

/**
 * The ref of the row of buttons at the top of what fills the screen, where that does not begin at the top of the
 * screen (a stage in the middle of a wide one): what hangs under a bar hangs under this one then.
 */
export function useBar<T extends HTMLElement>(): RefCallback<T> {
  return useTakesRoom("bar");
}

/** Under the bar of a page or of what fills the screen, wherever that ends. */
const underBar = (bar: number) => `max(env(safe-area-inset-top) + 4rem, ${bar + 2}px)`;

/**
 * For what stays under the bar of what fills the screen, for as long as it lasts: no toast lies on it, and a call that
 * rings hangs under it.
 */
export function useStandsUnderBar<T extends HTMLElement>(): {
  ref: RefCallback<T>;
  style: { top: string };
} {
  const { bar } = useTaken();
  return { ref: useUrgent<T>(), style: { top: underBar(bar) } };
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
  const { bar, standing } = useTaken();
  return {
    ref: useTakesRoom("hanging"),
    style: { top: `max(${underBar(bar)}, ${standing}px + 0.5rem)` },
  };
}
