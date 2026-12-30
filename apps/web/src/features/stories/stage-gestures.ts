import { useDrag } from "@use-gesture/react";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { PressHold } from "#/lib/press-hold";

/** A press longer than this pauses instead of tapping. */
const HOLD_MS = 220;
/** Finger travel that makes a press a swipe. */
const SLOP = 14;
/** How far a swipe sideways goes before letting go moves to the next person, and down before it closes. */
const SWIPE_REEL = 56;
const SWIPE_CLOSE = 90;
/** A flick this fast (px/ms) counts from a shorter swipe. */
const FLICK = 0.5;

export interface StageGestures {
  /** A tap, with where it landed across the stage (0 at the left edge, 1 at the right). */
  onTap(across: number): void;
  /** A press held (`true`) and let go (`false`). */
  onHold(holding: boolean): void;
  /** A swipe let go far enough, or flicked: to the left, to the right or down. */
  onSwipe(direction: "left" | "right" | "down"): void;
}

/**
 * The stage of the story viewer under a finger, a pen or a mouse: a tap, a hold, and swipes
 * sideways and down that the stage follows until they are let go (`offset`, in pixels, while
 * `dragging`). `@use-gesture/react`'s drag tells a tap from a swipe and locks a swipe to the way
 * it started.
 */
export function useStageGestures(handlers: StageGestures) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const latest = useRef(handlers);
  useEffect(() => {
    latest.current = handlers;
  });
  const [hold] = useState(
    () =>
      new PressHold({
        ms: HOLD_MS,
        slop: SLOP,
        onHold: (holding) => latest.current.onHold(holding),
      }),
  );
  useEffect(() => () => hold.stop(), [hold]);

  const settle = () => {
    setDragging(false);
    setOffset({ x: 0, y: 0 });
  };

  const drag = useDrag(
    ({
      event,
      down,
      last,
      tap,
      intentional,
      movement: [x, y],
      velocity: [vx, vy],
      xy,
      currentTarget,
    }) => {
      const pointer = event as globalThis.PointerEvent;
      // A button on the stage (another try of its film) has its presses to itself.
      if (pointer.target instanceof Element && pointer.target.closest("button")) return;
      // The press itself. (The library's `first` and `last` are only for a press that travelled;
      // one that did not ends as a `tap`.)
      if (event.type === "pointerdown") {
        hold.start(pointer);
        return;
      }
      if (tap) {
        settle();
        if (hold.end(pointer)) return;
        const box = (currentTarget as HTMLElement).getBoundingClientRect();
        handlers.onTap((xy[0] - box.left) / box.width);
        return;
      }
      if (last || !down) {
        settle();
        if (hold.end(pointer) || !intentional) return;
        if (x <= -SWIPE_REEL || (x < -SLOP && vx > FLICK)) handlers.onSwipe("left");
        else if (x >= SWIPE_REEL || (x > SLOP && vx > FLICK)) handlers.onSwipe("right");
        else if (y >= SWIPE_CLOSE || (y > SLOP && vy > FLICK)) handlers.onSwipe("down");
        return;
      }
      // A press that travels is a swipe, not a hold. Up is nothing; down drags the stage away.
      if (hold.move(pointer) || !intentional) return;
      setDragging(true);
      setOffset({ x, y: Math.max(0, y) });
    },
    {
      // The handler hears the press itself (for the hold), not only what has travelled.
      triggerAllEvents: true,
      filterTaps: true,
      tapsThreshold: SLOP,
      threshold: SLOP,
      axis: "lock",
      pointer: { buttons: 1 },
    },
  );

  /** The stage's handlers: the drag's, and a press the browser took away lets go of a hold. */
  const bind = () => {
    const handlers = drag();
    return {
      ...handlers,
      onPointerCancel(event: PointerEvent<HTMLElement>) {
        handlers.onPointerCancel?.(event);
        settle();
        hold.stop();
      },
    };
  };

  return { bind, offset, dragging };
}
