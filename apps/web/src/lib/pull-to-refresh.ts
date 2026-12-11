import { useDrag } from "@use-gesture/react";
import { useEffect, useRef, useState } from "react";

/** How far the indicator has to come down before letting go refreshes, and how far it comes at most. */
export const PULL_THRESHOLD = 64;
const PULL_MAX = 96;

/**
 * Pull to refresh for a timeline's scrolling element: a finger dragging down from the very top
 * moves an indicator along (`distance`, in pixels) and, past the threshold, refreshes when let
 * go (`refreshing` until `refresh` settles). The pull takes the place of the browser's own
 * overscroll, so the page behind is not reloaded with it. A mouse does not pull: the page's
 * refresh button is its way.
 *
 * The gesture is `@use-gesture/react`'s drag, locked to the way it started.
 */
export function usePullToRefresh(
  scroller: HTMLElement | null,
  refresh: (() => Promise<unknown>) | undefined,
): { distance: number; refreshing: boolean } {
  const [distance, setDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef(refresh);
  useEffect(() => {
    latest.current = refresh;
  });
  const pulling = useRef(false);

  useDrag(
    ({ event, first, last, canceled, movement: [, y], cancel }) => {
      if (first) {
        // Only a finger, only from the top of the list, only downwards.
        pulling.current =
          "touches" in event && !refreshing && (scroller?.scrollTop ?? 1) <= 0 && y > 0;
        if (!pulling.current) return cancel();
      }
      if (!pulling.current) return;
      // The page resists: the indicator travels half as far as the finger.
      const pulled = Math.min(PULL_MAX, Math.max(0, y) / 2);
      if (!last) {
        // The browser's own overscroll (its reload, the rubber band) stays out of it.
        if (event.cancelable) event.preventDefault();
        setDistance(pulled);
        return;
      }
      pulling.current = false;
      const run = latest.current;
      if (canceled || pulled < PULL_THRESHOLD || !run) {
        setDistance(0);
        return;
      }
      setRefreshing(true);
      setDistance(PULL_THRESHOLD);
      void run().finally(() => {
        setRefreshing(false);
        setDistance(0);
      });
    },
    {
      target: scroller ?? undefined,
      enabled: Boolean(scroller && refresh),
      axis: "y",
      // No `filterTaps`: the library then swallows every click that no drag of its own came before,
      // and with touch events that is each click of a mouse or a pen on a device that also has a
      // touch screen. A tap never reaches the handler anyway: it starts at the first pixel travelled.
      // Touch events, which can still refuse the browser's scroll once the pull has begun.
      pointer: { touch: true },
      eventOptions: { passive: false },
    },
  );

  return { distance, refreshing };
}
