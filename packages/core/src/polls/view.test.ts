import { describe, expect, it } from "vitest";
import {
  isNewVote,
  isOver,
  type PollView,
  picksIn,
  pollFacts,
  pollRoom,
  pollRows,
  takesVote,
  togglePick,
} from "./view";

const poll = (change: Partial<PollView> = {}): PollView => ({
  version: "1",
  question: "",
  choices: [
    { text: "a", votes: 1 },
    { text: "b", votes: 2 },
  ],
  multiple: false,
  mine: [],
  changeable: true,
  closed: false,
  voters: 3,
  ...change,
});
const keys = (view: PollView, now = 0) => pollFacts(view, now).map(({ key }) => key);

describe("a poll as its card draws it", () => {
  it("shares the votes in whole percent and marks the winners once it is over", () => {
    expect(pollRows(poll(), 0).map(({ percent, won }) => [percent, won])).toEqual([
      [33, false],
      [67, false],
    ]);
    expect(pollRows(poll({ closed: true }), 0).map(({ won }) => won)).toEqual([false, true]);
    const none = poll({ closed: true, choices: [{ text: "a", votes: 0 }] });
    expect(pollRows(none, 0)[0]).toMatchObject({ percent: 0, won: false });
  });

  it("is over once its time is, whatever the server said last", () => {
    expect(isOver(poll({ endsAt: 10 }), 9)).toBe(false);
    expect(isOver(poll({ endsAt: 10 }), 10)).toBe(true);
    expect(takesVote(poll({ endsAt: 10 }), 10)).toBe(false);
    expect(takesVote(poll({ mine: [0] }), 0)).toBe(true);
    expect(takesVote(poll({ mine: [0], changeable: false }), 0)).toBe(false);
  });

  it("says how long it runs in the unit that fits", () => {
    const hour = 3_600_000;
    const left = (ms: number) => pollFacts(poll({ endsAt: ms }), 0).slice(1);
    expect(left(90_000)).toEqual([{ key: "clockLeft", seconds: 90 }]);
    expect(left(5 * hour)).toEqual([
      { key: "hoursLeft", count: 5 },
      { key: "until", at: 5 * hour },
    ]);
    expect(left(24 * hour + 5000)[0]).toEqual({ key: "hoursLeft", count: 24 });
    expect(left(72 * hour)[0]).toEqual({ key: "daysLeft", count: 3 });
    expect(keys(poll({ endsAt: 10 }), 10)).toEqual(["voters", "ended"]);
    expect(keys(poll({ hidden: "voting", voters: 0, multiple: true }))).toEqual([
      "hiddenUntilVoting",
      "several",
      "open",
    ]);
  });

  it("keeps what is ticked only while the choices are the same", () => {
    const several = poll({ multiple: true, mine: [1] });
    const picks = togglePick(several, undefined, 0);
    expect(picksIn(several, picks)).toEqual([0, 1]);
    expect(picksIn({ ...several, version: "2" }, picks)).toEqual([1]);
    expect(isNewVote(several, [0, 1])).toBe(true);
    expect(isNewVote(several, [1])).toBe(false);
    expect(isNewVote(several, [])).toBe(false);
  });

  it("has room for all it will have, and keeps it once a vote or the end takes a button away", () => {
    const viewer = { votes: true, ends: true };
    const before = pollRoom(poll({ multiple: true }), 0, viewer);
    expect(before).toEqual({ vote: true, end: true, retract: true, final: false });
    expect(pollRoom(poll({ multiple: true, mine: [0] }), 0, viewer)).toEqual(before);
    const over = poll({ multiple: true, closed: true });
    expect(pollRoom(over, 0, viewer, before)).toEqual(before);
    expect(Object.values(pollRoom(over, 0, viewer))).not.toContain(true);
    // A vote for good says so also after it was given.
    const good = poll({ changeable: false });
    const reader = { votes: true, ends: false };
    expect(pollRoom(good, 0, reader)).toMatchObject({ final: true, retract: false, vote: false });
    expect(pollRoom({ ...good, mine: [0] }, 0, reader).final).toBe(true);
  });
});
