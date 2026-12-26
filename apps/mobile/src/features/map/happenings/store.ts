import { type common, feed } from "@tokuly/api";
import {
  type Happening,
  type LayerState,
  NO_HAPPENINGS,
  tellOpened,
} from "@tokuly/core/happenings";
import type { Echo } from "@tokuly/core/happenings/echo";
import { useState } from "react";
import { create } from "zustand";
import { api } from "#/lib/api";
import { readSecureNow, writeSecure } from "#/platform/secure-storage";
import { endMeet } from "../meet-store";
import { endReplay, isReplaying, replayShown, useReplay, useReplaying } from "../replay-store";

const CALM_KEY = "map.calm";
/** What echoed on this phone lately (`echo-watch.tsx`): it goes with the account. */
export const ECHOED_KEY = "map.echoed";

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
  /** What is new to the viewer since they last looked at the map, and was not opened yet. */
  unseen: ReadonlySet<string>;
  /** What they opened since the app started, here or on another device: it is new no more. */
  opened: ReadonlySet<string>;
  /** What was posted here before and may show for a moment (`@tokuly/core/happenings/echo`). */
  echo: Echo | null;
  /** The echo that stands on the map. */
  echoDrawn: string | null;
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
  unseen: new Set(),
  opened: new Set(),
  echo: null,
  echoDrawn: null,
  setCalm: (calm) => {
    set({ calm });
    void writeSecure(CALM_KEY, calm ? "1" : null).catch(() => {});
  },
}));

/** What stands on the map: what goes on now, or what did at the moment a replay is at. */
export function shownNow(): readonly Happening[] {
  return isReplaying() ? replayShown(useReplay.getState()) : useHappenings.getState().layer.shown;
}

/** `shownNow` for what draws it. */
export function useShown(): readonly Happening[] {
  const live = useHappenings((state) => state.layer.shown);
  const played = useReplay(replayShown);
  return useReplaying() ? played : live;
}

/** Whether this person's pin left the map since this was first asked; somebody without one never did. */
export function useLeft(userId: string): boolean {
  const there = useHappenings(({ layer }) => layer.pinned[userId] !== undefined);
  const [wasThere, setWasThere] = useState(there);
  if (there && !wasThere) setWasThere(true);
  return wasThere && !there;
}

/**
 * The viewer opens these here. Only what was marked as new is worth telling the server; in a
 * replay nothing is new.
 */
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

/** It has had its moment and settles. */
export function popped(id: string): void {
  useHappenings.setState(({ popping }) => ({ popping: popping.filter((other) => other !== id) }));
}

/** Nothing of the account's friends stays in memory, and the next one starts lively. */
export function clearHappenings(): void {
  endReplay();
  endMeet();
  useHappenings.getState().setCalm(false);
  useHappenings.setState({
    layer: NO_HAPPENINGS,
    popping: [],
    playing: null,
    unseen: new Set(),
    opened: new Set(),
    echo: null,
    echoDrawn: null,
  });
  void writeSecure(ECHOED_KEY, null).catch(() => {});
}
