import { common, community, create, fromDate, live, notes } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { pollOfMessage } from "../chat";
import { pollOfThread } from "../community";
import { pollOfStream } from "../live";
import { pollOfNote } from "../notes";
import { type PollView, pollFacts } from "./view";

const at = (ms: number) => fromDate(new Date(ms));
const keys = (view: PollView) => pollFacts(view, 0).map(({ key }) => key);

describe("a poll of each place", () => {
  it("reads a note's: one vote for good, its counts kept back as its author said", () => {
    const note = create(notes.PollSchema, {
      choices: [{ text: "a", votes: 3n }, { text: "b" }],
      resultsVisible: true,
      voterCount: 2n,
      choicesVersion: "7",
      endsAt: at(5000),
    });
    expect(pollOfNote(note)).toMatchObject({ changeable: false, voters: 2, endsAt: 5000 });
    // Another server that does not say how many people voted.
    expect(keys(pollOfNote({ ...note, voterCount: 0n }))[0]).toBe("votes");
    const kept = { ...note, resultsVisible: false };
    const { AFTER_VOTING, AFTER_END } = notes.PollResultsVisibility;
    expect(pollOfNote({ ...kept, resultsVisibility: AFTER_VOTING }).hidden).toBe("voting");
    expect(pollOfNote({ ...kept, resultsVisibility: AFTER_END }).hidden).toBe("end");
  });

  it("reads a thread's: a vote that can be changed, by the options' IDs", () => {
    const view = pollOfThread(
      create(community.PollSchema, {
        options: [
          { id: "x", text: "a", voteCount: 1 },
          { id: "y", text: "b", voteCount: 0 },
        ],
        myOptionIds: ["y"],
        resultsVisible: true,
        voterCount: 1,
      }),
    );
    expect(view).toMatchObject({ mine: [1], changeable: true, endsAt: undefined });
    expect(keys(view)).toEqual(["voters", "open"]);
  });

  it("reads a stream's: its counts come with the viewer's vote", () => {
    const stream = create(live.PollSchema, {
      id: "p",
      question: "q",
      options: [{ text: "a", voteCount: 2n }, { text: "b" }],
      totalVotes: 2n,
      endsAt: at(5000),
    });
    expect(pollOfStream(stream, true).hidden).toBe("voting");
    expect(pollOfStream(stream, false).hidden).toBeUndefined();
    expect(pollOfStream({ ...stream, viewerChoice: 2 }, true)).toMatchObject({
      mine: [1],
      hidden: undefined,
    });
    expect(pollOfStream({ ...stream, endedAt: at(1) }, true)).toMatchObject({ closed: true });
  });

  it("reads a chat's: the message asks", () => {
    const view = pollOfMessage(
      create(common.PollSchema, { choices: [{ text: "a", votes: 1n }], voterCount: 1n }),
      "どこ？",
    );
    expect(view).toMatchObject({ question: "どこ？", changeable: true, voters: 1 });
  });
});
