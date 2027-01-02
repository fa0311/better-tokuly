import { type RefCallback, useState } from "react";
import { useStandsOnBottom, useTaken, useTakesRoom, useUrgent } from "./toast-room";

// Apart from `toast-room`, which every page loads: only what comes over a page needs this.

/**
 * The ref of the row of buttons at the top of what fills the screen and has no `PageHeader` (a story, a short), which
 * may begin further down or have more rows than a page's: what hangs under a bar hangs under this one then, a call
 * that rings and, on a wide screen, the toasts.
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

/**
 * How much is taken right under such a head by what stands there (the small player, with what is free around it), for
 * what begins there and cannot be scrolled out from under it. It stays when the call ends, for as long as whoever asks
 * is mounted: nothing moves then.
 */
export function useRoomUnderHead(): number {
  const { head, standing } = useTaken();
  const room = head && standing > head.bottom ? standing - head.bottom : 0;
  const [kept, setKept] = useState(room);
  if (room > kept) setKept(room);
  return Math.max(room, kept);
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
 * For what stays over every page: under the head of one that has it (`useHeadOfPage`), at the left of that page; on the
 * others it stands on the bottom, where `style` says nothing.
 */
export function useStandsOnPage<T extends HTMLElement>(): {
  ref: RefCallback<T>;
  style: { top: number; left: number } | undefined;
} {
  const { head } = useTaken();
  const [bottom, urgent] = [useStandsOnBottom<T>(), useUrgent<T>()];
  return head
    ? { ref: urgent, style: { top: head.bottom + 8, left: head.left + 12 } }
    : { ref: bottom, style: undefined };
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
