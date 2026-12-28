import { dayToPlay, NO_REPLAY, type ReplayState, replayOpened } from "@tokuly/core/happenings";
import { serverNow } from "@tokuly/core/server/clock";
import type { Map as MapLibreMap } from "maplibre-gl";
import { flushSync } from "react-dom";
import { create } from "zustand";
import { accountToday } from "#/lib/account-time";
import { endMeet } from "./meet-store";
import { type Panel, useMapUi } from "./ui-store";

/** The map as it was before the replay: the camera, and what was open. */
interface Before {
  camera: Parameters<MapLibreMap["jumpTo"]>[0];
  stack: Panel[];
}

/** The day that is played on the map instead of now (`@tokuly/core/happenings`, `replay-state`). */
export const useReplay = create<ReplayState & { before: Before | null }>(() => ({
  ...NO_REPLAY,
  before: null,
}));

export const isReplaying = (): boolean => useReplay.getState().date !== null;
export const useReplaying = (): boolean => useReplay(({ date }) => date !== null);

/** The panels about now: what they are opened from is the live map, so a replay ends with them. */
const LIVE: ReadonlySet<Panel["kind"]> = new Set([
  "friends",
  "friend",
  "gathering",
  "me",
  "ghost",
  "trips",
  "safety",
  "shares",
]);
export const isLivePanel = ({ kind }: Panel): boolean => LIVE.has(kind);

/** Plays a day on the map, today unless one is asked for; `map` is remembered as it is. */
export function startReplay(map: MapLibreMap, asked?: string): void {
  endMeet();
  const { stack, close } = useMapUi.getState();
  // One clock says which day it is and how far that day has come.
  const now = serverNow();
  const date = dayToPlay(asked, accountToday(now));
  // Asked for again while one plays: that one goes on, unless it is another day's turn.
  if (isReplaying()) {
    close();
    if (asked !== undefined && date !== useReplay.getState().date) replayDay(date);
    return;
  }
  const before = {
    camera: {
      center: map.getCenter(),
      zoom: map.getZoom(),
      bearing: map.getBearing(),
      pitch: map.getPitch(),
      padding: map.getPadding(),
    },
    stack,
  };
  close();
  useReplay.setState((state) => ({ ...replayOpened(state, date, now), before }));
}

/** Another day of the same replay. */
export function replayDay(date: string): void {
  useReplay.setState((state) => replayOpened(state, date, serverNow()));
}

/** The live map again, wherever it is. */
export function endReplay(): void {
  if (isReplaying()) useReplay.setState({ ...NO_REPLAY, before: null });
}

/** The live map again, as it was: where it looked, and what was open. */
export function leaveReplay(map: MapLibreMap): void {
  const { before } = useReplay.getState();
  // What opens again may move the map; the map as it was has the last word.
  flushSync(() => {
    endReplay();
    if (before) useMapUi.setState({ stack: before.stack });
  });
  if (before) map.jumpTo(before.camera);
}
