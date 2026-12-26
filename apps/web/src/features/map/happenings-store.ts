import { type common, feed } from "@tokuly/api";
import {
  type Happening,
  type LayerState,
  NO_HAPPENINGS,
  tellOpened,
} from "@tokuly/core/happenings";
import type { Echo } from "@tokuly/core/happenings/echo";
import { readStorage } from "@tokuly/core/stored";
import * as v from "valibot";
import { create } from "zustand";
import { api } from "#/lib/api";
import { endMeet } from "./meet-store";
import { endReplay, isReplaying, useReplay } from "./replay-store";

const CALM_KEY = "tokuly.map.calm";
/** What echoed in this browser lately (`echo.tsx`): it goes with the account. */
export const ECHOED_KEY = "tokuly.map.echoed";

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
  /** What was posted here before and may show for a moment (`@tokuly/core/happenings/echo`). */
  echo: Echo | null;
  /** The echo that stands on the map. */
  echoDrawn: string | null;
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
  echo: null,
  echoDrawn: null,
  setCalm: (calm) => {
    window.localStorage.setItem(CALM_KEY, JSON.stringify(calm));
    set({ calm });
  },
}));

const NOTHING: readonly Happening[] = [];

/** What stands on the map: what is going on now, or, in a day's replay, what had happened by then. */
export function useShown(): readonly Happening[] {
  const live = useHappenings(({ layer }) => layer.shown);
  const then = useReplay(({ date, moment }) => date !== null && (moment?.shown ?? NOTHING));
  return then || live;
}

/** The viewer opens these here. In a replay that says nothing about what is new on the map. Only what was marked as new is worth telling the server. */
export function markOpened(ids: readonly string[]): void {
  if (isReplaying()) return;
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
  endReplay();
  endMeet();
  useHappenings.setState({
    layer: NO_HAPPENINGS,
    playing: null,
    calm: false,
    focusedKey: null,
    unseen: new Set(),
    opened: new Set(),
    echo: null,
    echoDrawn: null,
  });
  try {
    window.localStorage.removeItem(ECHOED_KEY);
  } catch {
    // Nothing was kept there either.
  }
}
