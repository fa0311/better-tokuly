import { Code, ConnectError } from "@connectrpc/connect";
import { create, notes } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { NOTE_POLL, newPoll } from "../polls";
import { pollDraftOf, pollInput, voteInNote } from "./poll";

describe("a note's poll being written", () => {
  it("is sent without its empty rows, and comes back from a draft as it was", () => {
    const poll = {
      ...newPoll(NOTE_POLL),
      multiple: true,
      seconds: 300,
      results: "afterEnd",
    } as const;
    const input = pollInput({ ...poll, choices: [" a ", "b", ""] });
    expect(input).toEqual({
      choices: ["a", "b"],
      multiple: true,
      durationSeconds: 300n,
      resultsVisibility: notes.PollResultsVisibility.AFTER_END,
    });
    expect(pollDraftOf(input)).toEqual({ ...poll, choices: ["a", "b"] });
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

  it("says which choices were read, and brings the poll as it is when they changed", async () => {
    const [read, now] = [poll("1", "a", "b"), poll("2", "c", "b")];
    const client = { votePoll: vi.fn(), getPoll: vi.fn() };
    client.votePoll.mockResolvedValueOnce({ poll: now });
    expect(await voteInNote(client, "n", read, [0])).toEqual({ poll: now });
    expect(client.votePoll).toHaveBeenCalledWith({
      noteId: "n",
      choices: [0],
      choicesVersion: "1",
    });

    const ended = refusal("POLL_CLOSED");
    client.votePoll.mockRejectedValueOnce(ended);
    const over = create(notes.PollSchema, { ...read, closed: true, voterCount: 3n });
    client.getPoll.mockResolvedValueOnce({ poll: over });
    expect(await voteInNote(client, "n", read, [0])).toEqual({ poll: over, refused: ended });

    // Not loaded: what the refusal says is enough to close it.
    client.votePoll.mockRejectedValueOnce(ended);
    client.getPoll.mockRejectedValueOnce(new Error("offline"));
    expect(await voteInNote(client, "n", read, [0])).toEqual({
      poll: { ...read, closed: true },
      refused: ended,
    });

    const muted = refusal("NOTE_NOT_FOUND");
    client.votePoll.mockRejectedValueOnce(muted);
    expect(await voteInNote(client, "n", read, [0])).toEqual({ refused: muted });
    expect(client.getPoll).toHaveBeenCalledTimes(2);

    const changed = refusal("POLL_CHANGED");
    client.votePoll.mockRejectedValue(changed);
    client.getPoll.mockResolvedValueOnce({ poll: now });
    expect(await voteInNote(client, "n", read, [0])).toEqual({ poll: now, refused: changed });
    client.getPoll.mockRejectedValueOnce(new Error("offline"));
    expect(await voteInNote(client, "n", read, [0])).toEqual({ poll: undefined, refused: changed });
  });
});
