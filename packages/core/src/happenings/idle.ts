import type { Happening } from "./model";

/**
 * How long the layer moves by itself (it bobs, a live ring beats, voices run along a line) after
 * something on it changed or the map came into view. Then it rests: a map that is left open draws
 * nothing while nothing happens, and what goes on is told by shape and colour all the same.
 */
export const IDLE_MOTION_MS = 5_200;

/** What sets the layer in motion again when it changes: which things are on it, not how they are told. */
export function stirredBy(shown: readonly Pick<Happening, "id">[]): string {
  return shown
    .map(({ id }) => id)
    .sort()
    .join();
}
