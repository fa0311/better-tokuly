import type { common } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import type { Happening } from "./model";
import type { Replay } from "./replay";
import { NO_REPLAY, replayOpened } from "./replay-open";
import {
  ownWay,
  replayLoaded,
  replayMoved,
  replayNote,
  replayPlayed,
  replayToggled,
  showsDay,
} from "./replay-state";

const HOUR = 3_600_000;
const user = { id: "aoi" } as common.UserSummary;
const thing = (id: string, startedAt: number): Happening => ({
  id,
  kind: "post",
  user,
  at: { lat: 1, lng: 2 },
  startedAt,
  path: "",
  emoji: "",
  title: "",
});
const dayOf = (...things: Happening[]): Replay => ({
  span: { from: 0, to: 24 * HOUR },
  things,
  routes: [],
  points: [],
  marks: [0, ...things.map(({ startedAt }) => startedAt), 24 * HOUR],
});
const full = dayOf(thing("a", 9 * HOUR), thing("b", 12 * HOUR));
const opened = replayOpened({ ...NO_REPLAY, speed: 2 }, "2026-05-01", 5);

describe("a replay", () => {
  it("opens with nothing on the map, at the speed the last one had", () => {
    expect(opened).toMatchObject({ date: "2026-05-01", openedAt: 5, moment: null, speed: 2 });
  });

  it("plays by itself once it is read, and not without motion or without anything in it", () => {
    expect(replayLoaded(opened, full, false)).toMatchObject({ playing: true, at: 8.75 * HOUR });
    expect(replayLoaded(opened, full, true)).toMatchObject({ playing: false, at: 0 });
    expect(replayLoaded(opened, dayOf(), false)).toMatchObject({ playing: false, at: 0 });
  });

  it("goes on where it is when something was taken back, without it", () => {
    const noon = replayMoved(replayLoaded(opened, full, true), 13 * HOUR);
    expect(noon.moment?.shown.map(({ id }) => id)).toEqual(["b", "a"]);
    const less = replayLoaded(noon, dayOf(thing("b", 12 * HOUR)), false);
    expect(less).toMatchObject({ at: 13 * HOUR, playing: false });
    expect(less.moment?.shown.map(({ id }) => id)).toEqual(["b"]);
  });

  it("pops what it passes while it plays, and nothing when it is moved", () => {
    const playing = replayLoaded(opened, full, false);
    const passed = replayPlayed(playing, 1_000, false);
    expect(passed.passed.map(({ id }) => id)).toEqual(["a"]);
    // The same list: nothing pops twice.
    expect(replayPlayed(passed, 16, false).passed).toBe(passed.passed);
    expect(replayMoved(playing, 13 * HOUR)).toMatchObject({ passed: [], playing: false });
  });

  it("stops at the end, and begins again from there", () => {
    const over = replayPlayed(replayLoaded(opened, full, false), 60_000, false);
    expect(over).toMatchObject({ at: 24 * HOUR, playing: false });
    expect(replayToggled(over)).toMatchObject({ at: 8.75 * HOUR, playing: true });
  });

  it("goes from thing to thing without motion", () => {
    let state = replayToggled(replayLoaded(opened, full, true));
    const stops = [];
    while (state.playing) {
      state = replayPlayed(state, 0, true);
      stops.push(state.at / HOUR);
    }
    expect(stops).toEqual([9, 12, 24]);
  });
});

describe("what the bar says", () => {
  const state = replayLoaded(opened, full, true);
  const empty = replayLoaded(opened, dayOf(), true);
  const day = { happenings: [] };
  const note = (more: Partial<Parameters<typeof replayNote>[0]>) =>
    replayNote({ state, day, failed: false, own: "read", ...more });

  it("is one thing at a time", () => {
    expect(note({})).toBeNull();
    expect(note({ day: undefined, state: opened })).toBe("loading");
    expect(note({ day: undefined, state: opened, failed: true })).toBe("failed");
    expect(note({ day: { happenings: [], since: 1 }, own: "failed" })).toBe("cut");
    expect(note({ own: "failed" })).toBe("ownRoute");
    // The day is made once the viewer's own way is known.
    expect(note({ state: opened, own: "pending" })).toBe("loading");
    expect(note({ state: empty })).toBe("empty");
  });
});

describe("the viewer's own way", () => {
  const read = { data: undefined, isLoadingError: false, isPaused: false };

  it("is waited for, but not when it cannot come", () => {
    expect(ownWay(read)).toBe("pending");
    expect(ownWay({ ...read, data: { points: [] } })).toBe("read");
    expect(ownWay({ ...read, isLoadingError: true })).toBe("failed");
    expect(ownWay({ ...read, isPaused: true })).toBe("failed");
  });
});

describe("the map a day is played on", () => {
  const points = [1, 2, 3, 4].map((lat) => ({ lat, lng: 0 }));
  const shows = (zoom: number, upTo: number) =>
    showsDay({ ...full, points }, zoom, ({ lat }) => lat <= upTo);

  it("stays where it is when it shows most of the day from near enough", () => {
    expect(shows(14, 2)).toBe(true);
    expect(shows(14, 1)).toBe(false);
    expect(shows(11, 4)).toBe(false);
  });
});
