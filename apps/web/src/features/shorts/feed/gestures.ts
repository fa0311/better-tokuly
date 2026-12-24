import { useDrag } from "@use-gesture/react";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { PressHold } from "#/lib/press-hold";

/** How long a press lasts before it is a hold, and how long a tap waits for a second one. */
const HOLD_MS = 420;
const DOUBLE_TAP_MS = 260;
/** Movement (CSS pixels) after which a press is the start of a swipe, not a tap. */
const SLOP = 12;

export interface SurfaceGestures {
  /** One tap, once it is clear no second one follows. */
  onTap(): void;
  /** Two taps in a row; the position is relative to the surface. */
  onDoubleTap(x: number, y: number): void;
  onHoldStart(): void;
  onHoldEnd(): void;
}

/**
 * Tap, double tap and press-and-hold on the video, for touch and mouse
 * alike. A press that moves is a swipe and belongs to the scroller: it is
 * none of the three. `@use-gesture/react`'s drag tells the tap from the
 * press that travelled; the hold (`PressHold`) and the second tap are on top of it.
 */
export function useSurfaceGestures(handlers: SurfaceGestures) {
  const latest = useRef(handlers);
  useEffect(() => {
    latest.current = handlers;
  });
  const [hold] = useState(
    () =>
      new PressHold({
        ms: HOLD_MS,
        slop: SLOP,
        onHold: (holding) => (holding ? latest.current.onHoldStart() : latest.current.onHoldEnd()),
      }),
  );
  const lastTap = useRef<{ at: number; timer?: ReturnType<typeof setTimeout> }>({ at: 0 });

  useEffect(
    () => () => {
      hold.stop();
      clearTimeout(lastTap.current.timer);
    },
    [hold],
  );

  const drag = useDrag(
    ({ event, tap, last, down, xy, currentTarget }) => {
      const pointer = event as globalThis.PointerEvent;
      // The press itself. (The library's `first` and `last` are only for a press that travelled;
      // one that did not ends as a `tap`.)
      if (event.type === "pointerdown") {
        hold.start(pointer);
        return;
      }
      if (tap) {
        if (hold.end(pointer)) return;
        const now = event.timeStamp;
        if (now - lastTap.current.at < DOUBLE_TAP_MS) {
          clearTimeout(lastTap.current.timer);
          lastTap.current = { at: 0 };
          const box = (currentTarget as HTMLElement).getBoundingClientRect();
          latest.current.onDoubleTap(xy[0] - box.left, xy[1] - box.top);
          return;
        }
        lastTap.current = {
          at: now,
          timer: setTimeout(() => latest.current.onTap(), DOUBLE_TAP_MS),
        };
        return;
      }
      if (last || !down) {
        hold.end(pointer);
        return;
      }
      // A press that travels before it is a hold is a swipe; a hold may wander and stays one.
      hold.move(pointer);
    },
    {
      // The handler hears the press itself (for the hold), not only what has travelled.
      triggerAllEvents: true,
      filterTaps: true,
      tapsThreshold: SLOP,
      threshold: SLOP,
      pointer: { buttons: 1 },
    },
  );

  // The drag's handlers; a press the browser took away (its own scroll began) lets go of a hold.
  const bound = drag();
  return {
    ...bound,
    onPointerCancel(event: PointerEvent<HTMLElement>) {
      bound.onPointerCancel?.(event);
      hold.stop();
    },
  };
}
