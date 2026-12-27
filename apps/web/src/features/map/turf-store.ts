import type { TurfSpot } from "@tokuly/core/footprints/turf";
import { create } from "zustand";
import { useHappenings } from "./happenings-store";
import { useMeeting } from "./meet-store";
import { useReplaying } from "./replay-store";

export type { TurfSpot };

/**
 * Whether the viewer has turf on (`GetTurf`): the ground they and their friends uncovered, under
 * the pins. It starts off with every page: it is something to look at, not a way the map is.
 */
export const useTurf = create<{ on: boolean }>(() => ({ on: false }));

export const setTurf = (on: boolean): void => useTurf.setState({ on });

/** It is on the map: not on a calm one, nor under a day's replay or friends being picked. */
export function useTurfShown(): boolean {
  const on = useTurf((state) => state.on);
  const calm = useHappenings((state) => state.calm);
  const replaying = useReplaying();
  const meeting = useMeeting();
  return on && !calm && !replaying && !meeting;
}
