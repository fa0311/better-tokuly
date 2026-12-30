import type { TurfSpot } from "@tokuly/core/footprints/turf";
import { create } from "zustand";

/** What the layer says of itself, for its bar and for a tap on the map, which are drawn outside it. */
interface LayerSays {
  /** What the line is about: a `TurfNote` or a `FogNote`. */
  note: string;
  line: string | undefined;
  /** Whose cell a point lies in, on everyone's; the layer's, since the hexagons' library comes with it. */
  find: ((at: { lat: number; lng: number }) => TurfSpot | undefined) | null;
  /** What failed is being read again. */
  trying: boolean;
  retry: (() => void) | null;
}

export const NOTHING_SAID: LayerSays = {
  note: "loading",
  line: undefined,
  find: null,
  trying: false,
  retry: null,
};

/**
 * あしあと as a layer of the live map. Whose it shows is in the map's address
 * (`/map?footprints=me|all|<user id>`, `footprintsOf` of `@tokuly/core/map`), as on the web.
 */
export const useLayerSays = create<LayerSays>(() => NOTHING_SAID);
