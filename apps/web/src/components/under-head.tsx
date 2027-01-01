import {
  Children,
  type ReactNode,
  type RefObject,
  useEffectEvent,
  useLayoutEffect,
  useRef,
} from "react";
import { useTakesRoom } from "#/lib/toast-room";
import { useRoomUnderHead } from "#/lib/under-bar";

/**
 * What is under the head of a page that keeps its foot (`useHeadOfPage`), where the small player of a call has its one
 * place. `over`: what comes and goes there (a live's pinned message, a poll, the bars of a talk), each of them nothing
 * while it is not there; it lies below the player, and toasts below it. `children`: the lines, which are given how
 * much they keep free at their start, so that the first of them begins below the player where nothing lies over them.
 */
export function UnderHead({
  over,
  children,
}: {
  over: readonly ReactNode[];
  children(room: number): ReactNode;
}) {
  const under = useRoomUnderHead();
  // Without what is not there.
  const there = Children.toArray(over);
  return (
    <>
      {there.length > 0 && <BelowPlayer room={under}>{there}</BelowPlayer>}
      {children(there.length > 0 ? 0 : under)}
    </>
  );
}

/** The head says where it ends without this, and the toasts go by this too. */
function BelowPlayer({ room, children }: { room: number; children: ReactNode }) {
  return (
    <div
      ref={useTakesRoom<HTMLDivElement>("below")}
      // On a short screen it scrolls in what the lines leave it, and the field under them stays.
      className="scrollbar-none min-h-0 shrink overflow-y-auto"
      style={{ paddingTop: room }}
      data-testid="below-player"
    >
      {children}
    </div>
  );
}

/** How far down it stands, wherever a page that slides or grows into view draws it meanwhile. */
function topOf(element: HTMLElement): number {
  let top = 0;
  for (let at: Element | null = element; at instanceof HTMLElement; at = at.offsetParent)
    top += at.offsetTop;
  return top;
}

/**
 * For a list of lines under such a head, which keeps `room` free over the first of them (its `padding-top`): what is
 * read stays where it is while something comes or goes over it, a bar or the small player. What grows in the list is
 * the virtualizer's to make up for. The browser's own hand is off: some browsers also make up for the padding, and
 * the lines then move by it twice.
 */
export function useLinesStay(list: RefObject<HTMLElement | null>, room: number): void {
  const start = useRef<number | undefined>(undefined);
  const stay = useEffectEvent(() => {
    if (!list.current) return;
    const now = topOf(list.current) + room;
    const moved = now - (start.current ?? now);
    start.current = now;
    if (moved !== 0) list.current.scrollTop += moved;
  });
  useLayoutEffect(() => {
    if (!list.current) return;
    list.current.style.overflowAnchor = "none";
    stay();
    const observer = new ResizeObserver(() => stay());
    observer.observe(list.current);
    return () => observer.disconnect();
  }, [list]);
  useLayoutEffect(() => stay(), [room]);
}
