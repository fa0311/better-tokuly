import type { RefCallback } from "react";
import { useTaken, useTakesRoom } from "./toast-room";

// Apart from `toast-room`, which every page loads: only what comes over a page needs this.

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
    style: { top: `calc(max(env(safe-area-inset-top) + 3.5rem, ${standing}px) + 0.5rem)` },
  };
}
