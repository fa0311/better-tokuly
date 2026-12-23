import { type LayerState, NO_HAPPENINGS } from "@tokuly/core/happenings";
import { create } from "zustand";
import { readSecureNow, writeSecure } from "#/platform/secure-storage";

const CALM_KEY = "map.calm";

interface HappeningsStore {
  layer: LayerState;
  /** The layer reduced to what goes on right now, without motion. */
  calm: boolean;
  /** The IDs of what bursts out right now, the first first. */
  popping: readonly string[];
  setCalm(calm: boolean): void;
}

function keptCalm(): boolean {
  try {
    return readSecureNow(CALM_KEY) === "1";
  } catch {
    return false;
  }
}

/** The live map's happenings layer (`@tokuly/core/happenings`): what is on it, and how lively it is. */
export const useHappenings = create<HappeningsStore>((set) => ({
  layer: NO_HAPPENINGS,
  calm: keptCalm(),
  popping: [],
  setCalm: (calm) => {
    set({ calm });
    void writeSecure(CALM_KEY, calm ? "1" : null).catch(() => {});
  },
}));

/** It has had its moment and settles. */
export function popped(id: string): void {
  useHappenings.setState(({ popping }) => ({ popping: popping.filter((other) => other !== id) }));
}

/** Nothing of the account's friends stays in memory, and the next one starts lively. */
export function clearHappenings(): void {
  useHappenings.getState().setCalm(false);
  useHappenings.setState({ layer: NO_HAPPENINGS, popping: [] });
}
