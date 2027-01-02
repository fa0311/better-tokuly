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
import { scrollerOf } from "#/components/keep-place";
import { cn } from "#/lib/cn";
import { useSticksToTop } from "#/lib/toast-room";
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
    /** Where the list starts: an element right before it. */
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

/** For what stands right before the newest: scrolled to, they begin under the word, which sticks there. */
export const STARTS_NEWEST = "scroll-mt-14";

/**
 * The line over a list for the word that says how many wait (`label`, nothing while none do), which shows them on a
 * press. It has its height (`h-10`, or the one in `className`) from the first frame, so the word covers no control of
 * the first row and nothing moves as it comes or goes. Further down the word stays in view, under the bar that sticks
 * to the top (`useStickyHead`), as far as the element goes that has the line and the list in it.
 */
export function ArrivedPill({
  label,
  start,
  newest,
  drawn,
  onShow,
  testId,
  className,
}: {
  label: string | false;
  start: RefObject<HTMLDivElement | null>;
  /** Right before the newest (`STARTS_NEWEST`), where something else may stand between the line and them: a press leads past it. */
  newest?: RefObject<HTMLElement | null>;
  /**
   * What the list is drawn from, another object once it changes, where what `onShow` puts there is not drawn as it
   * returns: the page goes there once it is. Gone there before, a list that draws only the rows near the screen still
   * corrects its place from where the page was, and takes it back.
   */
  drawn?: object;
  onShow(): void;
  testId: string;
  className?: string;
}) {
  const line = useRef<HTMLDivElement>(null);
  const asked = useRef<object>(undefined);
  const toNewest = () => {
    if (!start.current || !line.current) return;
    const begins = newest?.current;
    const under = start.current.getBoundingClientRect().top + line.current.offsetHeight;
    if (begins && begins.getBoundingClientRect().top > under + 1) {
      begins.scrollIntoView();
      return;
    }
    // Scrolled past its place, the line stands away from it by just that much.
    const past =
      line.current.getBoundingClientRect().top - start.current.getBoundingClientRect().top;
    if (past > 0) scrollerOf(line.current)?.scrollBy({ top: -past });
  };
  const show = () => {
    asked.current = drawn;
    // Drawn first: a browser would hold what it was scrolled to before.
    flushSync(() => onShow());
    if (!drawn) toNewest();
  };
  // After the list has put its own place right, which it does as it is laid out.
  useEffect(() => {
    if (!asked.current || asked.current === drawn) return;
    asked.current = undefined;
    toNewest();
  });
  return (
    <>
      <div ref={start} />
      <div
        ref={useSticksToTop(line)}
        className={cn(
          "pointer-events-none sticky top-[calc(var(--sticky-head,0px)+0.5rem)] z-10 flex h-10 justify-center",
          className,
        )}
      >
        {label !== false && (
          <button
            type="button"
            data-testid={testId}
            className="sticker pressable pointer-events-auto inline-flex h-10 shrink-0 animate-pop-in items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-black text-on-brand"
            onClick={show}
          >
            <ArrowUp className="size-4" strokeWidth={3} />
            {label}
          </button>
        )}
      </div>
    </>
  );
}
