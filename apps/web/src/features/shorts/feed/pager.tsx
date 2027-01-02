import type { shorts } from "@tokuly/api";
import { type FeedSlide, slideLoad } from "@tokuly/core/shorts";
import { useDrag } from "@use-gesture/react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "#/lib/cn";
import { SCREEN_KEYS, useHotkeys } from "#/lib/hotkeys";
import { useTranslation } from "#/lib/use-translation";
import { ShortSlide } from "./slide";
import { setFeedMuted, useFeedSound } from "./use-short-video";

/** How long the wheel is ignored after it turned a page: one flick of a trackpad is one short. */
const WHEEL_LOCK_MS = 650;

/** How far a mouse drags the feed (CSS pixels) before letting go turns the page, and the flick (px/ms) that does from less. */
const DRAG_TURN = 80;
const DRAG_FLICK = 0.5;

/** Slides kept as boxes behind the one on screen; further back is one spacer. */
const KEEP_BEHIND = 3;

/**
 * The swipe feed's scroller: one short per page, snapping. Only the short
 * on screen plays; it and the next one hold a `<video>`, the few around it
 * are boxes, and everything further back is a single spacer as tall as the
 * slides it stands for, so a long feed costs no more than a short one.
 *
 * Indexes are positions in the whole feed. `slides` is the part that is
 * loaded, starting at `offset`: pages the feed let go of lie in the spacer.
 * Scrolling back into it shows black until the feed has read them again.
 *
 * Touch scrolls natively. The wheel turns one page per flick; a mouse drags
 * the feed along and lets go of it on the next or the previous short; the
 * arrow keys, Page Up/Down and J/K turn pages, Space pauses, M mutes.
 */
export function ShortPager({
  slides,
  offset,
  source,
  startIndex,
  onIndexChange,
  end,
}: {
  slides: FeedSlide[];
  /** Position of `slides[0]` in the whole feed. */
  offset: number;
  source: shorts.PlaybackSource;
  /** The position to open on. Read once. */
  startIndex: number;
  /** The position on screen changed (`offset + slides.length` = the end slide). */
  onIndexChange(index: number): void;
  /** The slide after the last short: "loading more", "that was all", an invitation. */
  end: ReactNode;
}) {
  const { t } = useTranslation("shorts");
  const scroller = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(startIndex);
  const count = offset + slides.length;

  // Open on the right short before the first paint.
  const first = useRef(startIndex);
  useLayoutEffect(() => {
    const element = scroller.current;
    if (element && first.current > 0) element.scrollTop = first.current * element.clientHeight;
  }, []);

  // Which slide is on screen: the scroll position in slide heights, read once a frame while it moves.
  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    let height = element.clientHeight;
    const resize = new ResizeObserver(() => {
      height = element.clientHeight;
    });
    resize.observe(element);
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (height === 0) return;
        setCurrent(Math.round(element.scrollTop / height));
        restedRef.current();
      });
    };
    element.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      element.removeEventListener("scroll", onScroll);
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => onIndexChange(current), [current, onIndexChange]);

  // The turn the feed is making, and the presses that came during it: each is taken once it is at rest.
  const turn = useRef<{ from: number; left: boolean } | undefined>(undefined);
  const pressed = useRef<number[]>([]);
  const letGo = () => {
    turn.current = undefined;
    pressed.current = [];
  };
  const go = (delta: number, start?: number) => {
    const element = scroller.current;
    if (!element?.clientHeight) return;
    const from = start ?? Math.round(element.scrollTop / element.clientHeight);
    const target = Math.min(Math.max(0, from + delta), count);
    // A turn to where the feed stands moves nothing, and would never end.
    if (Math.abs(target * element.clientHeight - element.scrollTop) < 1) return;
    turn.current = { from: element.scrollTop, left: false };
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ top: target * element.clientHeight, behavior: calm ? "auto" : "smooth" });
  };
  /** One short on or back for one press. A key held down goes on as the feed comes to rest, and stops with it. */
  const press = (delta: number, held = false) => {
    if (!turn.current) go(delta);
    else if (!held) pressed.current.push(delta);
  };
  /** Ends the turn once a slide stands at the top again, and begins the next that was asked for. */
  const rested = () => {
    const element = scroller.current;
    if (!element || !turn.current) return;
    turn.current.left ||= Math.abs(element.scrollTop - turn.current.from) >= 1;
    const index = Math.round(element.scrollTop / element.clientHeight);
    const slide = element.querySelector(`[data-index="${index}"]`);
    const top = element.getBoundingClientRect().top + element.clientTop;
    if (!turn.current.left || !slide) return;
    if (Math.abs(slide.getBoundingClientRect().top - top) >= 1) return;
    turn.current = undefined;
    while (!turn.current && pressed.current.length > 0) go(pressed.current.shift() ?? 0, index);
  };
  const restedRef = useRef(rested);
  useEffect(() => {
    restedRef.current = rested;
  });
  const togglePlayback = () =>
    scroller.current
      ?.querySelector<HTMLElement>(`[data-index="${current}"] [data-surface]`)
      ?.click();
  // The feed's keys. A sheet or a menu that is open has them, and so has a text field.
  useHotkeys("down,pagedown,j", ({ repeat }) => press(1, repeat), SCREEN_KEYS);
  useHotkeys("up,pageup,k", ({ repeat }) => press(-1, repeat), SCREEN_KEYS);
  useHotkeys(
    "m",
    () => {
      const sound = useFeedSound.getState();
      setFeedMuted(!(sound.muted || sound.blocked));
    },
    SCREEN_KEYS,
  );
  // Space by where it is on the keyboard; on a button, a link or a tab it presses that instead.
  useHotkeys("space", togglePlayback, {
    ...SCREEN_KEYS,
    useKey: false,
    ignoreEventWhen: (event) =>
      SCREEN_KEYS.ignoreEventWhen(event) ||
      (event.target instanceof Element && event.target.closest("button, a, [role='tab']") !== null),
  });

  // A mouse wheel moves a snapping scroller by a notch and it springs back: turn a page instead.
  const goRef = useRef(go);
  useEffect(() => {
    goRef.current = go;
  });
  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    let lockedUntil = 0;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
      event.preventDefault();
      if (event.timeStamp < lockedUntil || Math.abs(event.deltaY) < 8) return;
      lockedUntil = event.timeStamp + WHEEL_LOCK_MS;
      pressed.current = [];
      goRef.current(event.deltaY > 0 ? 1 : -1);
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, []);

  // A mouse has no swipe of the browser's own: the feed follows a drag that starts on the video
  // (the gesture library's drag), free of its snapping, and lands on a short when let go.
  const dragged = useRef({ on: false, top: 0, index: 0 });
  const mouseDrag = useDrag(
    ({ event, first, last, tap, canceled, movement: [, y], velocity: [, speed], cancel }) => {
      const element = scroller.current;
      const pointer = event as PointerEvent;
      // A press let go where it began is the video's tap.
      if (tap) return;
      if (first) {
        const onVideo =
          pointer.target instanceof Element && pointer.target.closest("[data-surface]") !== null;
        // A finger scrolls the feed itself; a drag from a button or the caption is not the feed's.
        if (!element || pointer.pointerType !== "mouse" || !onVideo) return cancel();
        letGo();
        dragged.current = { on: true, top: element.scrollTop + y, index: current };
        element.style.scrollSnapType = "none";
      }
      if (!element || !dragged.current.on) return;
      if (!last) {
        element.scrollTop = dragged.current.top - y;
        return;
      }
      dragged.current.on = false;
      element.style.scrollSnapType = "";
      const turned = !canceled && (Math.abs(y) > DRAG_TURN || speed > DRAG_FLICK);
      go(turned ? -Math.sign(y) : 0, dragged.current.index);
    },
    { axis: "y", filterTaps: true, pointer: { buttons: 1, capture: false } },
  );

  // The first slide drawn as a box; the ones before it are the spacer.
  const firstDrawn = Math.max(offset, Math.min(current, count) - KEEP_BEHIND);
  return (
    <>
      <div
        ref={scroller}
        {...mouseDrag()}
        data-testid="short-pager"
        // A finger takes the feed over from the keys.
        onTouchStart={letGo}
        // Heights before the slide on screen are kept exact by hand: the browser must not move it.
        className="scrollbar-none absolute inset-0 snap-y snap-mandatory overflow-y-auto overscroll-y-contain bg-black [overflow-anchor:none] md:rounded-[2rem] md:border-[3px] md:border-ink"
      >
        {firstDrawn > 0 && (
          <div aria-hidden style={{ height: `${firstDrawn * 100}%` }} data-testid="pager-spacer" />
        )}
        {slides.map(({ key, entry }, local) => {
          const index = offset + local;
          if (index < firstDrawn) return null;
          const load = slideLoad(index, current);
          return (
            <div key={key} data-index={index} className="h-full w-full snap-start snap-always">
              {load !== "empty" && (
                <ShortSlide slide={key} entry={entry} load={load} source={source} />
              )}
            </div>
          );
        })}
        <div data-index={count} className="h-full w-full snap-start snap-always">
          {end}
        </div>
      </div>
      <PagerArrows
        className="hidden md:flex"
        previous={current > 0 ? () => press(-1) : undefined}
        next={current < count ? () => press(1) : undefined}
        labels={{ previous: t("pager.previous"), next: t("pager.next") }}
      />
    </>
  );
}

/** Up and down buttons next to the stage, for a mouse. */
function PagerArrows({
  previous,
  next,
  labels,
  className,
}: {
  previous?: () => void;
  next?: () => void;
  labels: { previous: string; next: string };
  className?: string;
}) {
  const button =
    "pressable sticker grid size-12 place-items-center rounded-full bg-surface text-ink disabled:opacity-40";
  return (
    <div
      className={cn("absolute top-1/2 left-full ml-4 -translate-y-1/2 flex-col gap-3", className)}
    >
      <button
        type="button"
        className={button}
        aria-label={labels.previous}
        disabled={!previous}
        onClick={previous}
      >
        <ChevronUp className="size-6" />
      </button>
      <button
        type="button"
        className={button}
        aria-label={labels.next}
        disabled={!next}
        onClick={next}
      >
        <ChevronDown className="size-6" />
      </button>
    </div>
  );
}
