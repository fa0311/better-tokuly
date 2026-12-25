import { type Happening, NO_REPLAY, type ReplayState, replayOpened } from "@tokuly/core/happenings";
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

/** Plays `date` on the map, or another day of the same replay. */
export function replayDay(date: string): void {
  useReplay.setState((state) => replayOpened(state, date, serverNow()));
}

/** The live map again. */
export function endReplay(): void {
  if (isReplaying()) useReplay.setState(NO_REPLAY);
}
