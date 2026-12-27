import type { TurfNote, TurfSpot } from "@tokuly/core/footprints/turf";
import { create } from "zustand";

interface TurfStore {
  /** The viewer has turf on (`GetTurf`): the ground they and their friends uncovered, under the pins. */
  on: boolean;
  /** What the layer says of itself, for the line that stands below the map's other things. */
  note: TurfNote;
  /** Whose cell a point lies in; the layer's, since the hexagons' library comes with it. */
  find: ((at: { lat: number; lng: number }) => TurfSpot | undefined) | null;
  retry: (() => void) | null;
}

const OFF: TurfStore = { on: false, note: "loading", find: null, retry: null };

/** It starts off with every start of the app: it is something to look at, not a way the map is. */
export const useTurf = create<TurfStore>(() => OFF);

export const setTurf = (on: boolean): void => useTurf.setState({ ...OFF, on });
