import { type common, feed } from "@tokuly/api";
import { type LayerState, NO_HAPPENINGS, tellOpened } from "@tokuly/core/happenings";
import { readStorage } from "@tokuly/core/stored";
import * as v from "valibot";
import { create } from "zustand";
import { api } from "#/lib/api";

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
  /** What is new to the viewer since they last looked at the map, and was not opened yet. */
  unseen: ReadonlySet<string>;
  /** What they opened since the page loaded, here or on another device: it is new no more. */
  opened: ReadonlySet<string>;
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
  unseen: new Set(),
  opened: new Set(),
  setCalm: (calm) => {
    window.localStorage.setItem(CALM_KEY, JSON.stringify(calm));
    set({ calm });
  },
}));

/** The viewer opens these here. Only what was marked as new is worth telling the server. */
export function markOpened(ids: readonly string[]): void {
  const { unseen } = useHappenings.getState();
  tellOpened(
    () => api().service(feed.HappeningService),
    ids.filter((id) => unseen.has(id)),
  );
  wereOpened(ids);
}

/** These were opened, on whichever device. */
export function wereOpened(ids: readonly string[]): void {
  useHappenings.setState(({ opened, unseen }) => ({
    opened: new Set([...opened, ...ids]),
    unseen: new Set([...unseen].filter((id) => !ids.includes(id))),
  }));
}

/** Nothing of the account's friends stays in memory, and the next one starts lively. */
export function clearHappenings(): void {
  useHappenings.setState({
    layer: NO_HAPPENINGS,
    playing: null,
    calm: false,
    focusedKey: null,
    unseen: new Set(),
    opened: new Set(),
  });
}
