import type { common } from "@tokuly/api";
import { type LayerState, NO_HAPPENINGS } from "@tokuly/core/happenings";
import { readStorage } from "@tokuly/core/stored";
import * as v from "valibot";
import { create } from "zustand";

const CALM_KEY = "tokuly.map.calm";

/** The item of a reel that plays: the layer stands its person where it happened. */
export interface Playing {
  user: common.UserSummary;
  lat: number;
  lng: number;
  label: string;
}

interface HappeningsStore {
  layer: LayerState;
  playing: Playing | null;
  /** The layer reduced to what goes on right now, without motion. */
  calm: boolean;
  /** The thing the keyboard is on. */
  focusedKey: string | null;
  setCalm(calm: boolean): void;
}

/** The live map's happenings layer: what is on it, and how lively it is. */
export const useHappenings = create<HappeningsStore>((set) => ({
  layer: NO_HAPPENINGS,
  playing: null,
  calm:
    typeof window !== "undefined" &&
    (readStorage(() => window.localStorage, CALM_KEY, v.boolean()) ?? false),
  focusedKey: null,
  setCalm: (calm) => {
    window.localStorage.setItem(CALM_KEY, JSON.stringify(calm));
    set({ calm });
  },
}));

/** Nothing of the account's friends stays in memory, and the next one starts lively. */
export function clearHappenings(): void {
  useHappenings.setState({ layer: NO_HAPPENINGS, playing: null, calm: false, focusedKey: null });
}
