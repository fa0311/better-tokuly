import { Code, ConnectError } from "@connectrpc/connect";
import { create, fromDate, notes } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import {
  canVote,
  castVote,
  NO_PICKS,
  newPoll,
  picksIn,
  pollFacts,
  pollInput,
  pollReady,
  pollRemaining,
  pollShares,
  togglePick,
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

describe("a vote", () => {
  const poll = (version: string, ...choices: string[]) =>
    create(notes.PollSchema, {
      choices: choices.map((text) => ({ text })),
      choicesVersion: version,
    });
  const refusal = (reason: string) =>
    new ConnectError("no", Code.FailedPrecondition, { "x-tokuly-error": reason });

  it("keeps what is ticked only while the choices are the same", () => {
    const read = poll("1", "a", "b", "c");
    const picks = togglePick(read, togglePick(read, NO_PICKS, 2), 0);
    expect(picksIn(read, picks)).toEqual([0, 2]);
    expect(picksIn(read, togglePick(read, picks, 2))).toEqual([0]);
    const changed = poll("2", "c", "b", "a");
    expect(picksIn(changed, picks)).toEqual([]);
    expect(picksIn(changed, togglePick(changed, picks, 1))).toEqual([1]);
  });

  it("says which choices were read, and brings the poll as it is when they changed", async () => {
    const [read, now] = [poll("1", "a", "b"), poll("2", "c", "b")];
    const client = { votePoll: vi.fn(), getPoll: vi.fn() };
    client.votePoll.mockResolvedValueOnce({ poll: now });
    expect(await castVote(client, "n", read, [0])).toEqual({ poll: now });
    expect(client.votePoll).toHaveBeenCalledWith({
      noteId: "n",
      choices: [0],
      choicesVersion: "1",
    });

    const ended = refusal("POLL_CLOSED");
    client.votePoll.mockRejectedValueOnce(ended);
    expect(await castVote(client, "n", read, [0])).toEqual({ refused: ended });
    expect(client.getPoll).not.toHaveBeenCalled();

    const changed = refusal("POLL_CHANGED");
    client.votePoll.mockRejectedValue(changed);
    client.getPoll.mockResolvedValueOnce({ poll: now });
    expect(await castVote(client, "n", read, [0])).toEqual({ poll: now, refused: changed });
    client.getPoll.mockRejectedValueOnce(new Error("offline"));
    expect(await castVote(client, "n", read, [0])).toEqual({ poll: undefined, refused: changed });
  });
});
