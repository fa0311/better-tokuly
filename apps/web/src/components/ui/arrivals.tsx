import {
  type Left,
  letIn,
  NONE_WAITING,
  shownOf,
  showsAtOnce,
  type Waiting,
  waitingSince,
  withWaiting,
} from "@tokuly/core/arrivals";
import { ArrowUp } from "lucide-react";
import { type RefObject, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cn } from "#/lib/cn";
import { useVisitMemory } from "#/lib/visit";

/**
 * A list whose newest is on top, read while more arrives (`@tokuly/core/arrivals`). Whoever hears of an
 * arrival calls `arrives` before it is listed; `shown` is what to draw. `of`: which list it is; another
 * order or filter begins with nothing waiting. `name`: which list of the product, for one that is kept current
 * away from its screen: come back to, what arrived meanwhile waits too.
 */
export function useArrivals<T extends { id: string }>(
  listed: readonly T[],
  of = "",
  name?: string,
) {
  const start = useRef<HTMLDivElement>(null);
  const { left, keep } = useVisitMemory<Left<T>>(name && `${name} ${of}`);
  const [held, setHeld] = useState(() => ({
    of,
    waiting: left ? waitingSince(left, listed) : (NONE_WAITING as Waiting<T>),
  }));
  const waiting = held.of === of ? held.waiting : NONE_WAITING;
  const change = (next: (waiting: Waiting<T>) => Waiting<T>) =>
    setHeld((before) => ({ of, waiting: next(before.of === of ? before.waiting : NONE_WAITING) }));
  const { shown, arrived } = shownOf(listed, waiting);
  // Everything that was there went: what waits moves nothing any more.
  if (arrived > 0 && shown.length === 0) change((before) => letIn(before));
  useEffect(() => keep(shown.length > 0 ? { shown, waiting } : undefined));
  return {
    /** Where the list starts: an element without height right before it. */
    start,
    shown,
    arrived,
    waiting,
    /** One is about to be listed: on top, or under the one `under` names, which may be anywhere. */
    arrives(id: string, own: boolean, under = "") {
      const top = start.current?.getBoundingClientRect().top;
      const standing = {
        own,
        empty: !under && listed.length === 0,
        below: !under && top !== undefined && top >= window.innerHeight,
      };
      if (!showsAtOnce(standing)) change((before) => withWaiting(before, id, under, shown));
    },
    letIn: (under = "") => change((before) => letIn(before, under)),
  };
}

/**
 * Says how many wait, over the start of the list, where it takes no room, and shows them on a press.
 * `inView`: it stays in view further down (a sheet). `inLine`: it comes right after the line over the rows (a
 * heading, which starts at the left) and stands at that line's end, for rows that are pressed as a whole.
 */
export function ArrivedPill({
  label,
  start,
  inView = false,
  inLine = false,
  onShow,
  testId,
}: {
  label: string;
  start: RefObject<HTMLDivElement | null>;
  inView?: boolean;
  inLine?: boolean;
  onShow(): void;
  testId: string;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none z-10 flex h-0",
        inLine ? "relative bottom-1.5 items-end justify-end" : "justify-center",
        !inLine && (inView ? "sticky top-2" : "relative top-2"),
      )}
    >
      <button
        type="button"
        data-testid={testId}
        className="sticker pressable pointer-events-auto inline-flex h-10 shrink-0 animate-pop-in items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-black text-on-brand"
        onClick={() => {
          // Drawn first: a browser would hold what it was scrolled to before.
          flushSync(() => onShow());
          start.current?.scrollIntoView({ block: "nearest" });
        }}
      >
        <ArrowUp className="size-4" strokeWidth={3} />
        {label}
      </button>
    </div>
  );
}
