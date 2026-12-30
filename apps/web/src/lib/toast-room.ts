import { clearOfField } from "@tokuly/core/toast";
import { type Ref, type RefCallback, useCallback, useSyncExternalStore } from "react";

/**
 * What toasts keep off right now (`docs/develop/ui.md`): what stands on the
 * bottom of the screen (a `Dialog` on a phone, the pickers, the map's sheets),
 * with `ref={useStandsOnBottom()}`, and what is urgent wherever it stands (a
 * running SOS, a ringing call), with `ref={useUrgent()}`.
 */

/** From the screen's top edge, in pixels. */
export interface Band {
  top: number;
  bottom: number;
}

export interface Taken {
  /** How far up from the bottom edge the open sheets reach (0 with none open). */
  sheet: number;
  /** From the first urgent surface's top to the last one's bottom. */
  urgent: Band | null;
}

type Kind = "bottom" | "urgent";

const NOTHING: Taken = { sheet: 0, urgent: null };
/** Where each surface rests; `null` until it does. */
const surfaces = new Map<HTMLElement, { kind: Kind; at: Band | null }>();
const listeners = new Set<() => void>();
let taken = NOTHING;

function update(): void {
  const resting = (kind: Kind) =>
    [...surfaces.values()].flatMap((each) => (each.kind === kind && each.at ? [each.at] : []));
  const urgent = resting("urgent");
  const next: Taken = {
    sheet: Math.max(0, ...resting("bottom").map(({ top }) => window.innerHeight - top)),
    urgent: urgent.length
      ? {
          top: Math.min(...urgent.map(({ top }) => top)),
          bottom: Math.max(...urgent.map(({ bottom }) => bottom)),
        }
      : null,
  };
  if (
    next.sheet === taken.sheet &&
    next.urgent?.top === taken.urgent?.top &&
    next.urgent?.bottom === taken.urgent?.bottom
  )
    return;
  taken = next;
  for (const listener of listeners) listener();
}

/** What moves the surface when it moves: itself, and what it stands in (the foot of a full screen sliding in). */
function carriers(surface: HTMLElement): HTMLElement[] {
  const found: HTMLElement[] = [];
  for (let at: HTMLElement | null = surface; at; at = at.parentElement) found.push(at);
  return found;
}

/** Notes where the surface is once it rests. */
function measure(surface: HTMLElement): void {
  const entry = surfaces.get(surface);
  if (!entry) return;
  // Sliding in or out, it is not where it will rest: measure once it is there.
  // (An animation that has finished but holds its last frame is listed too: not moving.)
  const moving = carriers(surface)
    .flatMap((element) => element.getAnimations())
    .filter((animation) => animation.playState === "running");
  if (moving.length > 0) {
    void Promise.allSettled(moving.map((animation) => animation.finished)).then(() =>
      measure(surface),
    );
    return;
  }
  const { top, bottom } = surface.getBoundingClientRect();
  entry.at = { top: Math.round(top), bottom: Math.round(bottom) };
  update();
}

function takesRoom(surface: HTMLElement, kind: Kind): () => void {
  surfaces.set(surface, { kind, at: null });
  const observer = new ResizeObserver(() => measure(surface));
  observer.observe(surface);
  // What is over an urgent surface in its column pushes it down without resizing it: the column grows.
  if (kind === "urgent") for (const element of carriers(surface)) observer.observe(element);
  const onResize = () => measure(surface);
  window.addEventListener("resize", onResize);
  // A surface first measured in its starting style (below the screen, its slide-in not begun, so
  // nothing is running yet) is measured again where the slide-in ends: moving does not resize it.
  const onArrived = ({ target }: Event) =>
    target instanceof Node && target.contains(surface) && measure(surface);
  document.addEventListener("transitionend", onArrived);
  document.addEventListener("animationend", onArrived);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", onResize);
    document.removeEventListener("transitionend", onArrived);
    document.removeEventListener("animationend", onArrived);
    surfaces.delete(surface);
    update();
  };
}

function useTakesRoom<T extends HTMLElement>(kind: Kind, ref?: Ref<T>): RefCallback<T> {
  return useCallback(
    (surface: T) => {
      const unset = setRef(ref, surface);
      const release = takesRoom(surface, kind);
      return () => {
        unset();
        release();
      };
    },
    [kind, ref],
  );
}

/**
 * The ref of a sheet on the bottom of the screen: it counts for as long as it
 * is mounted. `ref`, when given, is kept pointing at it too.
 */
export function useStandsOnBottom<T extends HTMLElement>(ref?: Ref<T>): RefCallback<T> {
  return useTakesRoom("bottom", ref);
}

/**
 * The ref of what has to be pressed now if at all, wherever it stands: no toast lies on it, and none
 * opens over it. It counts for as long as it is mounted. `ref`, when given, is kept pointing at it too.
 */
export function useUrgent<T extends HTMLElement>(ref?: Ref<T>): RefCallback<T> {
  return useTakesRoom("urgent", ref);
}

/** Points `ref` (an object or a callback) at `element`; returns what lets it go again. */
export function setRef<T>(ref: Ref<T> | undefined, element: T): () => void {
  if (typeof ref === "function") {
    const cleanup = ref(element);
    return typeof cleanup === "function" ? cleanup : () => ref(null);
  }
  if (ref) ref.current = element;
  return () => {
    if (ref) ref.current = null;
  };
}

/** What toasts keep off right now. */
export function useTaken(): Taken {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => taken,
    () => NOTHING,
  );
}

/** Below this much room above a sheet, toasts would lie on the page's own header: they go to the top. */
const ROOM_ABOVE_SHEET = 200;
/** What stands on the bottom and is no higher than this (a floating card) leaves room to spread out. */
const LOW_SHEET = 280;
/** Between a toast and what it keeps off. */
const GAP = 12;
/** A toast of two lines and the gap before it. */
const ONE_TOAST = 88;
/** Room for the three toasts that show at once. */
const THREE_TOASTS = 3 * ONE_TOAST;
/** The floating tab bar of a phone. */
const TAB_BAR = 84;

export interface ToastPlace {
  /** The edge the newest toast is at; the others open away from it. */
  side: "top" | "bottom";
  /** From that edge, in pixels; `null`: the edge's own margin (the header's, the tab bar's). */
  offset: number | null;
  /** Side by side from the start, not stacked. */
  spread: boolean;
}

/**
 * Where toasts go. They hang under what is urgent and open downwards, away from it, or stand above it
 * when a sheet leaves no room between. Otherwise they are at the top on wide screens; on phones they
 * stand above the tab bar or the sheet, or at the top when the sheet leaves no room above it.
 */
export function toastPlace(phone: boolean, height: number, { sheet, urgent }: Taken): ToastPlace {
  const low = phone && sheet <= LOW_SHEET;
  if (urgent) {
    const under = height - (phone ? Math.max(sheet, TAB_BAR) : 0) - urgent.bottom;
    if (under < ONE_TOAST && urgent.top >= ONE_TOAST)
      return { side: "bottom", offset: height - urgent.top + GAP, spread: false };
    return { side: "top", offset: urgent.bottom + GAP, spread: low && under >= THREE_TOASTS };
  }
  if (!phone || (sheet > 0 && height - sheet < ROOM_ABOVE_SHEET))
    return { side: "top", offset: null, spread: false };
  return { side: "bottom", offset: sheet > 0 ? sheet + GAP : null, spread: low };
}

/** The header of a phone's page. */
const HEADER = 64;
/** What has the focus and is typed in. */
const TYPED_IN =
  "input:not([type=button], [type=checkbox], [type=color], [type=file], [type=radio], [type=range], [type=submit]), textarea, [contenteditable]";

/**
 * `place`, for the toasts of `list`, clear of the field that is typed in now (`clearOfField`): where they would lie
 * on it they hang past it. `list` stands where `place` has it.
 */
export function clearOfTyping(place: ToastPlace, list: Element): ToastPlace {
  const typed = document.activeElement;
  if (!typed?.matches(TYPED_IN)) return place;
  const height = window.innerHeight;
  const [toasts, field] = [list.getBoundingClientRect(), typed.getBoundingClientRect()];
  if (field.right <= toasts.left || field.left >= toasts.right) return place;
  const [start, end, way] =
    place.side === "top"
      ? [toasts.top, height, { top: field.top, bottom: field.bottom }]
      : // From the bottom up, as they open.
        [
          height - toasts.bottom,
          height - HEADER,
          { top: height - field.bottom, bottom: height - field.top },
        ];
  const room = clearOfField(start, end, way);
  return {
    side: place.side,
    offset: room.from > start ? Math.round(room.from) + GAP : place.offset,
    spread: place.spread && room.end - room.from >= THREE_TOASTS,
  };
}
