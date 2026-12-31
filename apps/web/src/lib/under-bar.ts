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

/**
 * The ref of the head of a page (its bar and what else stays under it) whose foot is in use up to the edge: a talk's
 * newest messages and its field. What stays over every page (the small player) hangs under the head there.
 */
export function useHeadOfPage<T extends HTMLElement>(): RefCallback<T> {
  return useTakesRoom("head");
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

/** The same under the head of a page that has one (`useHeadOfPage`), at the left of that page. */
export function useStandsUnderHead<T extends HTMLElement>(head: {
  left: number;
  bottom: number;
}): {
  ref: RefCallback<T>;
  style: { top: number; left: number };
} {
  return { ref: useUrgent<T>(), style: { top: head.bottom + 8, left: head.left + 12 } };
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
