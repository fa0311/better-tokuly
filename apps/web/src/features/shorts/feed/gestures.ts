import { useDrag } from "@use-gesture/react";
import { type PointerEvent, useEffect, useRef } from "react";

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
 * press that travelled; the hold and the second tap are timers on top of it.
 */
export function useSurfaceGestures(handlers: SurfaceGestures) {
  const latest = useRef(handlers);
  useEffect(() => {
    latest.current = handlers;
  });
  const press = useRef<{ hold?: ReturnType<typeof setTimeout>; held: boolean }>({ held: false });
  const lastTap = useRef<{ at: number; timer?: ReturnType<typeof setTimeout> }>({ at: 0 });

  /** The press is over, or became a swipe: whether it was a hold. */
  const release = () => {
    clearTimeout(press.current.hold);
    if (!press.current.held) return false;
    press.current.held = false;
    latest.current.onHoldEnd();
    return true;
  };
  useEffect(
    () => () => {
      clearTimeout(press.current.hold);
      clearTimeout(lastTap.current.timer);
    },
    [],
  );

  const drag = useDrag(
    ({ event, tap, last, down, intentional, xy, currentTarget }) => {
      // The press itself. (The library's `first` and `last` are only for a press that travelled;
      // one that did not ends as a `tap`.)
      if (event.type === "pointerdown") {
        clearTimeout(press.current.hold);
        press.current.held = false;
        press.current.hold = setTimeout(() => {
          press.current.held = true;
          latest.current.onHoldStart();
        }, HOLD_MS);
        return;
      }
      if (tap) {
        if (release()) return;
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
        release();
        return;
      }
      // A press that travels before it is a hold is a swipe; a hold may wander and stays one.
      if (intentional && !press.current.held) clearTimeout(press.current.hold);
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
      release();
    },
  };
}
