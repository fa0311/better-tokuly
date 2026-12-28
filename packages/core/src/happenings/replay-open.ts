import { parseDay } from "../format/days";
import type { Happening } from "./model";
import type { Replay, ReplayMoment, ReplaySpeed } from "./replay";

// What an app's store of the replay begins with, by itself: the map has it from its first download,
// and what works the day out (`./replay`) comes with the layer.

/**
 * A replay that is open, as each app's store holds it: which day, how far it is, whether it
 * plays. The apps only draw it and say how much time went by.
 */
export interface ReplayState {
  /** The day that is open; `null`: the map is the live one. */
  date: string | null;
  /** When that day was opened: today is played up to here, so that its end stays where it is. */
  openedAt: number;
  /** The day itself, once it was read. */
  replay: Replay | null;
  at: number;
  moment: ReplayMoment | null;
  playing: boolean;
  speed: ReplaySpeed;
  /** What the play passed last: it pops. */
  passed: readonly Happening[];
}

export const NO_REPLAY: ReplayState = {
  date: null,
  openedAt: 0,
  replay: null,
  at: 0,
  moment: null,
  playing: false,
  speed: 1,
  passed: [],
};

/** The day the replay opens on: the one asked for, or today without one that has begun. */
export const dayToPlay = (asked: string | undefined, today: string): string =>
  asked !== undefined && asked <= today && parseDay(asked) ? asked : today;

/** Another day, or the first; how fast it plays stays. */
export const replayOpened = ({ speed }: ReplayState, date: string, now: number): ReplayState => ({
  ...NO_REPLAY,
  speed,
  date,
  openedAt: now,
});
