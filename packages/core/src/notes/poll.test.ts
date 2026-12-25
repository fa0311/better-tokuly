import { create, fromDate, notes } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  canVote,
  newPoll,
  pollFacts,
  pollInput,
  pollReady,
  pollRemaining,
  pollShares,
} from "./poll";

describe("a poll being written", () => {
  it("is ready once every choice is filled in and they all differ", () => {
    const poll = newPoll();
    expect(pollReady(poll)).toBe(false);
    expect(pollReady({ ...poll, choices: ["a", " a "] })).toBe(false);
    expect(pollReady({ ...poll, choices: ["a", "b"] })).toBe(true);
    expect(pollInput({ ...poll, choices: [" a ", "b"] }).choices).toEqual(["a", "b"]);
  });
});

describe("a poll being read", () => {
  it("says how long is left in the largest unit that fits", () => {
    expect(pollRemaining(0, 1)).toEqual(["poll.ended", 0]);
    expect(pollRemaining(90_000, 0)).toEqual(["poll.minutesLeft", 2]);
    expect(pollRemaining(5 * 3_600_000, 0)).toEqual(["poll.hoursLeft", 5]);
    expect(pollRemaining(72 * 3_600_000, 0)).toEqual(["poll.daysLeft", 3]);
  });

  it("says who voted and how long it runs, also when another server leaves some of it out", () => {
    const choices = [create(notes.PollChoiceSchema, { text: "a", votes: 3n })];
    const poll = create(notes.PollSchema, { choices, resultsVisible: true, voterCount: 2n });
    expect(pollFacts(poll, 0)).toEqual([["poll.voters", 2]]);
    expect(pollFacts({ ...poll, voterCount: 0n }, 0)).toEqual([["poll.votes", 3]]);
    expect(pollFacts({ ...poll, voterCount: 0n, choices: [] }, 0)).toEqual([["poll.voters", 0]]);
    const later = fromDate(new Date(120_000));
    expect(pollFacts({ ...poll, resultsVisible: false, endsAt: later }, 0)).toEqual([
      ["poll.hidden", 0],
      ["poll.minutesLeft", 2],
    ]);
    // Its server ended it early.
    expect(pollFacts({ ...poll, endsAt: later, closed: true }, 0)[1]).toEqual(["poll.ended", 0]);
  });

  it("shares the votes in whole percent, and takes a vote only once", () => {
    const poll = create(notes.PollSchema, {
      choices: [
        { text: "a", votes: 1n },
        { text: "b", votes: 2n },
      ],
    });
    expect(pollShares(poll)).toEqual([33, 67]);
    expect(canVote(poll, true)).toBe(true);
    expect(canVote({ ...poll, myChoices: [0] }, true)).toBe(false);
    expect(canVote({ ...poll, closed: true }, true)).toBe(false);
    expect(canVote(poll, false)).toBe(false);
  });
});
