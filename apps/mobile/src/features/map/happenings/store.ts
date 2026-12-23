import type { common } from "@tokuly/api";
import { type LayerState, NO_HAPPENINGS } from "@tokuly/core/happenings";
import { create } from "zustand";
import { readSecureNow, writeSecure } from "#/platform/secure-storage";

const CALM_KEY = "map.calm";

/** The item of a reel that plays: its person stands where it happened. */
export interface Playing {
  user: common.UserSummary;
  lat: number;
  lng: number;
  label: string;
}

interface HappeningsStore {
  layer: LayerState;
  /** The layer reduced to what goes on right now, without motion. */
  calm: boolean;
  /** The IDs of what bursts out, the first first: several at one pin take turns. */
  popping: readonly string[];
  playing: Playing | null;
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
  playing: null,
  setCalm: (calm) => {
    set({ calm });
    void writeSecure(CALM_KEY, calm ? "1" : null).catch(() => {});
  },
}));

/** Whether the viewer sees this person precisely now (themselves always): only then anything of theirs is on the map. */
export function useSeen(userId: string | undefined): boolean {
  return useHappenings(
    ({ layer }) =>
      userId !== undefined && (userId === layer.viewerId || layer.people[userId] !== undefined),
  );
}

/** It has had its moment and settles. */
export function popped(id: string): void {
  useHappenings.setState(({ popping }) => ({ popping: popping.filter((other) => other !== id) }));
}

/** Nothing of the account's friends stays in memory, and the next one starts lively. */
export function clearHappenings(): void {
  useHappenings.getState().setCalm(false);
  useHappenings.setState({ layer: NO_HAPPENINGS, popping: [], playing: null });
}
