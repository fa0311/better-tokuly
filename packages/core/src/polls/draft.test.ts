import { describe, expect, it } from "vitest";
import {
  CHAT_POLL,
  checkPoll,
  cleanPollText,
  NOTE_POLL,
  newPoll,
  pollDuration,
  STREAM_POLL,
  THREAD_POLL,
} from "./draft";

const check = (question: string, choices: string[], place = STREAM_POLL) =>
  checkPoll({ question, choices }, place);

describe("a poll being written", () => {
  it("is cleaned as the server cleans it", () => {
    expect(cleanPollText("  たいやき\n と　クレープ ")).toBe("たいやき と クレープ");
    expect(check(" 今日の おやつは？ ", ["たいやき", "", " クレープ"])).toMatchObject({
      ready: true,
      question: "今日の おやつは？",
      choices: ["たいやき", "クレープ"],
      choiceProblems: [undefined, undefined, undefined],
    });
  });

  it("needs two choices, and its question only where the place asks for one", () => {
    expect(check("q", ["a", " "]).ready).toBe(false);
    expect(check("", ["a", "b"]).ready).toBe(false);
    for (const place of [NOTE_POLL, THREAD_POLL, CHAT_POLL])
      expect(check("", ["a", "b"], place).ready).toBe(true);
  });

  it("takes as many choices as the place does", () => {
    const rows = (count: number) => Array.from({ length: count }, (_, index) => `${index}`);
    for (const place of [NOTE_POLL, THREAD_POLL, STREAM_POLL, CHAT_POLL]) {
      expect(check("q", rows(place.maxChoices), place).ready).toBe(true);
      expect(check("q", rows(place.maxChoices + 1), place).ready).toBe(false);
    }
  });

  it("names a choice that repeats an earlier one", () => {
    const { choiceProblems, ready } = check("q", ["はい", "いいえ", " はい "]);
    expect(choiceProblems).toEqual([undefined, undefined, "duplicate"]);
    expect(ready).toBe(false);
  });

  it("counts what a person sees as characters", () => {
    const fits = "👍🏽".repeat(STREAM_POLL.choiceMax);
    expect(check("q", [fits, "b"]).ready).toBe(true);
    expect(check("q", [`${fits}👍🏽`, "b"]).choiceProblems[0]).toBe("tooLong");
    expect(check("👍🏽".repeat(101), ["a", "b"]).questionProblem).toBe("tooLong");
  });

  it("keeps the lines of a question that is a message", () => {
    expect(check(" どっち？\nはやめに ", ["a", "b"], CHAT_POLL).question).toBe(
      "どっち？\nはやめに",
    );
  });

  it("starts with a length the place offers", () => {
    for (const place of [NOTE_POLL, THREAD_POLL, STREAM_POLL, CHAT_POLL])
      expect(place.durations).toContain(newPoll(place).seconds);
  });

  it("says a length in the largest unit", () => {
    expect([0, 30, 300, 3600, 86_400].map(pollDuration)).toEqual([
      { key: "byHand", count: 0 },
      { key: "seconds", count: 30 },
      { key: "minutes", count: 5 },
      { key: "hours", count: 1 },
      { key: "days", count: 1 },
    ]);
  });
});
