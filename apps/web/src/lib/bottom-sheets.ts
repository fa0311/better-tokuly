import { type Ref, type RefCallback, useCallback, useSyncExternalStore } from "react";

/**
 * The sheets standing on the bottom of the screen right now (a `Dialog` on a
 * phone, the pickers, the map's sheets), so that toasts rise above them rather
 * than lying on their buttons. A sheet takes part with `ref={useStandsOnBottom()}`.
 */

const sheets = new Map<HTMLElement, number>();
const listeners = new Set<() => void>();
let clearance = 0;

function update(): void {
  const next = Math.max(0, ...sheets.values());
  if (next === clearance) return;
  clearance = next;
  for (const listener of listeners) listener();
}

/** What moves the sheet when it moves: itself, and what it stands in (the foot of a full screen sliding in). */
function carriers(sheet: HTMLElement): HTMLElement[] {
  const found: HTMLElement[] = [];
  for (let at: HTMLElement | null = sheet; at; at = at.parentElement) found.push(at);
  return found;
}

/** How far up from the bottom edge the sheet reaches where it rests. */
function measure(sheet: HTMLElement): void {
  if (!sheets.has(sheet)) return;
  // Sliding in or out, it is not where it will rest: measure once it is there.
  // (An animation that has finished but holds its last frame is listed too: not moving.)
  const moving = carriers(sheet)
    .flatMap((element) => element.getAnimations())
    .filter((animation) => animation.playState === "running");
  if (moving.length > 0) {
    void Promise.allSettled(moving.map((animation) => animation.finished)).then(() =>
      measure(sheet),
    );
    return;
  }
  sheets.set(sheet, Math.round(window.innerHeight - sheet.getBoundingClientRect().top));
  update();
}

function standsOnBottom(sheet: HTMLElement): () => void {
  sheets.set(sheet, 0);
  const observer = new ResizeObserver(() => measure(sheet));
  observer.observe(sheet);
  const onResize = () => measure(sheet);
  window.addEventListener("resize", onResize);
  // A sheet first measured in its starting style (below the screen, its slide-in not begun, so
  // nothing is running yet) is measured again where the slide-in ends: moving does not resize it.
  const onArrived = ({ target }: Event) =>
    target instanceof Node && target.contains(sheet) && measure(sheet);
  document.addEventListener("transitionend", onArrived);
  document.addEventListener("animationend", onArrived);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", onResize);
    document.removeEventListener("transitionend", onArrived);
    document.removeEventListener("animationend", onArrived);
    sheets.delete(sheet);
    update();
  };
}

/**
 * The ref of a sheet on the bottom of the screen: it counts for as long as it
 * is mounted. `ref`, when given, is kept pointing at it too.
 */
export function useStandsOnBottom<T extends HTMLElement>(ref?: Ref<T>): RefCallback<T> {
  return useCallback(
    (sheet: T) => {
      const unset = setRef(ref, sheet);
      const release = standsOnBottom(sheet);
      return () => {
        unset();
        release();
      };
    },
    [ref],
  );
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

/** How far up from the bottom edge the open sheets reach, in pixels (0 with none open). */
export function useBottomSheetHeight(): number {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => clearance,
    () => 0,
  );
}
