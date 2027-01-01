import { useDrag } from "@use-gesture/react";
import { type ReactNode, useState } from "react";
import { cn } from "#/lib/cn";

export interface SwipeAction {
  key: string;
  label: string;
  icon?: ReactNode;
  /** The colour behind it: `danger` for what removes, `brand` for the rest. */
  tone?: "brand" | "danger" | "ink";
  onPress(): void;
}

const FILL: Record<NonNullable<SwipeAction["tone"]>, string> = {
  brand: "bg-brand text-on-brand",
  danger: "bg-danger text-[#17122b]",
  ink: "bg-ink-soft text-surface",
};

/** How far a row is swiped before letting go takes its action. */
const THRESHOLD = 88;
/** How far it follows at most. */
const LIMIT = 140;
/** A flick this fast (px/ms) takes the action from a shorter swipe. */
const FLICK = 0.5;

/**
 * A row whose one frequent action is a swipe away (mark read, archive, delete), under the same
 * name as the phone app's: swiped far enough (or flicked) and let go, the action runs and the row
 * comes back (a removed row then leaves its list). `left` is revealed by a swipe to the right,
 * `right` by a swipe to the left. A finger and a pen swipe it; a mouse drag selects the row's text
 * as anywhere else, and moving up or down first is the page's scroll. Every screen keeps the same
 * actions in the row's menu or buttons too: a swipe is never the only way.
 *
 * The gesture is `@use-gesture/react`'s drag (direction lock, taps told from drags, the click
 * after a drag swallowed).
 */
export function SwipeableRow({
  left,
  right,
  children,
  className,
  "data-testid": testId,
}: {
  left?: SwipeAction;
  right?: SwipeAction;
  children: ReactNode;
  /** The frame's shape (its corners), so the panel behind is clipped to it. */
  className?: string;
  "data-testid"?: string;
}) {
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);

  const bind = useDrag(
    ({
      movement: [x],
      velocity: [speed],
      direction: [way],
      last,
      tap,
      canceled,
      event,
      cancel,
    }) => {
      // A mouse drags to select text; its way to the action is the row's menu.
      if ((event as PointerEvent).pointerType === "mouse") return cancel();
      if (tap) return;
      if (!last) {
        setDragging(true);
        setOffset(x);
        return;
      }
      setDragging(false);
      setOffset(0);
      if (canceled) return;
      const flicked = speed > FLICK && Math.sign(way) === Math.sign(x) && Math.abs(x) > 24;
      if (Math.abs(x) < THRESHOLD && !flicked) return;
      (x > 0 ? left : right)?.onPress();
    },
    {
      axis: "x",
      filterTaps: true,
      enabled: Boolean(left || right),
      bounds: { left: right ? -LIMIT : 0, right: left ? LIMIT : 0 },
      rubberband: 0.12,
      // Listeners on the window rather than a captured pointer: the drag goes on outside the row.
      pointer: { capture: false },
    },
  );

  const shown = offset > 0 ? left : offset < 0 ? right : undefined;
  const armed = Math.abs(offset) >= THRESHOLD;

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {shown && (
        <div
          aria-hidden
          className={cn(
            "absolute inset-0 flex items-center px-6 font-black",
            FILL[shown.tone ?? "brand"],
            offset < 0 ? "justify-end" : "justify-start",
          )}
        >
          <span
            className={cn("flex items-center gap-2 transition-transform", armed && "scale-110")}
          >
            {shown.icon}
            {shown.label}
          </span>
        </div>
      )}
      <div
        {...bind()}
        // A link in it is not picked up by the browser's own drag, which would end the swipe.
        onDragStart={(event) => event.preventDefault()}
        data-testid={testId}
        className={cn(
          // Up and down stay the page's scroll; sideways is the row's.
          "relative touch-pan-y",
          dragging ? "select-none" : "transition-transform duration-200 ease-out-soft",
        )}
        style={{ transform: offset ? `translateX(${offset}px)` : undefined }}
      >
        {children}
      </div>
    </div>
  );
}
