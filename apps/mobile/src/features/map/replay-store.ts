import { zonedDate } from "@tokuly/core/format";
import {
  dayToPlay,
  type Happening,
  NO_REPLAY,
  type ReplayState,
  replayOpened,
} from "@tokuly/core/happenings";
import { serverNow } from "@tokuly/core/server/clock";
import { create } from "zustand";

/** The day that is played on the map instead of now (`@tokuly/core/happenings`, `replay-state`). */
export const useReplay = create<ReplayState>(() => NO_REPLAY);

export const isReplaying = (): boolean => useReplay.getState().date !== null;
export const useReplaying = (): boolean => useReplay(({ date }) => date !== null);

const NOTHING: readonly Happening[] = [];
/** What stands on the map at the moment the replay is at. */
export const replayShown = ({ moment }: ReplayState): readonly Happening[] =>
  moment?.shown ?? NOTHING;

/** Another day of the same replay. */
export function replayDay(date: string): void {
  useReplay.setState((state) => replayOpened(state, date, serverNow()));
}

/**
 * Plays a day on the map, today on the calendar of `zone` unless one is asked for: one clock says
 * which day it is and how far it has come. A day that plays already goes on.
 */
export function openReplay(zone: string, asked?: string): void {
  const now = serverNow();
  const date = dayToPlay(asked, zonedDate(now, zone));
  if (isReplaying() && (asked === undefined || date === useReplay.getState().date)) return;
  useReplay.setState((state) => replayOpened(state, date, now));
}

/** The live map again. */
export function endReplay(): void {
  if (isReplaying()) useReplay.setState(NO_REPLAY);
}
