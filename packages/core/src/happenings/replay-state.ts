import type { HappeningDay } from "./listing";
import type { Point } from "./model";
import { nextMark, playedFor, playsFrom, popsBetween, type Replay, replayAt } from "./replay";
import type { ReplayState } from "./replay-open";

// How a replay that is open (`ReplayState`) goes on: the apps say only how much time went by.

export const isEmptyDay = ({ things, routes }: Replay): boolean =>
  things.length === 0 && routes.length === 0;

/** To another moment of the day. */
function reached(state: ReplayState, at: number): ReplayState {
  const { replay } = state;
  return replay ? { ...state, at, moment: replayAt(replay, at, state.moment ?? undefined) } : state;
}

/**
 * The day was read, or something in it changed. The first time it begins to play by itself, unless
 * motion is not wanted (`still`); later it goes on where it is.
 */
export function replayLoaded(state: ReplayState, replay: Replay, still: boolean): ReplayState {
  const first = state.replay === null;
  const next = reached({ ...state, replay }, first ? replay.span.from : state.at);
  return first && !still ? replayToggled(next) : next;
}

/**
 * The same for the day's own page, which shows all of it at first: it rests at its end, and plays
 * when somebody asks it to. One that rests there still does when the day has got longer.
 */
export function replayRested(state: ReplayState, date: string, replay: Replay): ReplayState {
  if (state.date !== date || !state.replay || (!state.playing && state.at >= state.replay.span.to))
    return replayMoved({ ...state, date, replay, moment: null }, replay.span.to);
  return replayLoaded(state, replay, true);
}

/** Play, or pause. A day with nothing in it does not play. */
export function replayToggled(state: ReplayState): ReplayState {
  const { replay, playing, at } = state;
  if (playing || !replay || isEmptyDay(replay)) return { ...state, playing: false };
  return { ...reached(state, playsFrom(replay, at)), playing: true };
}

/** The slider was moved: what it passes does not pop. */
export const replayMoved = (state: ReplayState, at: number): ReplayState => ({
  ...reached(state, at),
  playing: false,
});

/** `elapsed` milliseconds of playing went by; when `still`, one step from thing to thing did. */
export function replayPlayed(state: ReplayState, elapsed: number, still: boolean): ReplayState {
  const { replay, at, speed } = state;
  if (!replay || !state.playing) return state;
  const next = still ? nextMark(replay, at) : playedFor(replay, at, elapsed, speed);
  const passed = popsBetween(replay, at, next);
  return {
    ...reached(state, next),
    playing: next < replay.span.to,
    passed: passed.length > 0 ? passed : state.passed,
  };
}

/** From this zoom on a day is seen for what it is: further out, a walk is a dot. */
const NEAR_ENOUGH = 12;

/**
 * Whether the map shows the day well enough to stay where it is: most of it is in view (`isSeen`:
 * where nothing covers the map), and near enough.
 */
export function showsDay(
  { points }: Replay,
  zoom: number,
  isSeen: (point: Point) => boolean,
): boolean {
  return zoom >= NEAR_ENOUGH && points.filter(isSeen).length >= points.length / 2;
}

/**
 * How the read of the viewer's own way stands. The day is made (`replayOf`) once this is not pending: it
 * may be all there is of the day, or its beginning, and a day begins to play only once. A read that waits
 * for the network does not hold back what is there.
 */
export type OwnWay = "pending" | "failed" | "read";

export function ownWay(read: {
  data: unknown;
  isLoadingError: boolean;
  isPaused: boolean;
}): OwnWay {
  if (read.data !== undefined) return "read";
  return read.isLoadingError || read.isPaused ? "failed" : "pending";
}

/** The one line the bar says about the day, the most important first; none when all of it plays. */
export type ReplayNote = "loading" | "failed" | "empty" | "cut" | "ownRoute";

export function replayNote({
  state: { replay },
  day,
  failed,
  own,
}: {
  state: ReplayState;
  day: HappeningDay | undefined;
  /** The day could not be read, and nothing of it is there. */
  failed: boolean;
  own: OwnWay;
}): ReplayNote | null {
  if (failed) return "failed";
  if (!day || !replay) return "loading";
  if (day.since !== undefined) return "cut";
  if (own === "failed") return "ownRoute";
  return isEmptyDay(replay) ? "empty" : null;
}
