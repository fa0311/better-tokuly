import { useSyncExternalStore } from "react";
import type { FoldFeature, HingeState } from "react-native-nitro-hinge";
import type { Fold } from "./fold";

export type { Fold };

/**
 * The fold as Jetpack WindowManager tells it (`react-native-nitro-hinge`). A build from before the
 * library was added has no such module: it knows of no fold, as a phone without one.
 */
type Library = typeof import("react-native-nitro-hinge");
const library = ((): Library | null => {
  try {
    return require("react-native-nitro-hinge") as Library;
  } catch {
    return null;
  }
})();

/** Open flat, a crease one does not see parts nothing: Android says when it does (`isSeparating`). */
export function partingFold(folds: readonly FoldFeature[]): Fold | null {
  const fold = folds.find((each) => each.isSeparating);
  if (!fold) return null;
  const { x, y, width, height } = fold.bounds;
  return fold.orientation === "vertical"
    ? { runs: "down", start: x, end: x + width }
    : { runs: "across", start: y, end: y + height };
}

/**
 * How long a phone stays half open before the app parts at its fold. On its way open or shut it passes
 * through half open too, and the layout of that moment would flash up between the two it goes between.
 */
const HELD_MS = 400;

/** The fold as the layout follows it, the same for every component: what a posture is once it is held. */
export function heldFold(source: Pick<Library["hinge"], "getState" | "addChangeListener">) {
  let shown = partingFold(source.getState().foldFeatures);
  let waiting: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();
  const show = (fold: Fold | null) => {
    if (fold?.runs === shown?.runs && fold?.start === shown?.start && fold?.end === shown?.end)
      return;
    shown = fold;
    for (const listener of listeners) listener();
  };
  const follow = ({ foldFeatures }: Pick<HingeState, "foldFeatures">) => {
    clearTimeout(waiting);
    const fold = partingFold(foldFeatures);
    // Flat, shut, or turned while half open: there is nothing to wait for.
    if (!fold || shown) show(fold);
    else waiting = setTimeout(() => show(fold), HELD_MS);
  };
  let started = false;
  return {
    get: () => shown,
    subscribe(listener: () => void) {
      listeners.add(listener);
      // Once for the app's life: the layout is on screen as long as the app is.
      if (!started) {
        started = true;
        source.addChangeListener(follow);
        follow(source.getState());
      }
      return () => void listeners.delete(listener);
    },
  };
}

const held = library && heldFold(library.hinge);

export const useFold: () => Fold | null = held
  ? () => useSyncExternalStore(held.subscribe, held.get)
  : () => null;
