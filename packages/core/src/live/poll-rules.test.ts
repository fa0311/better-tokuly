import { live, ruleKinds } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { checkPollDraft, POLL_OPTION_MAX, POLL_QUESTION_MAX, pollText } from "./poll-rules";

describe("live poll rules", () => {
  it("count graphemes of the text as stored, as the server does", () => {
    // A family emoji is one grapheme, eight UTF-16 units.
    const family = "👨‍👩‍👧";
    expect(checkPollDraft(family.repeat(POLL_QUESTION_MAX), ["a", "b"]).question).toBeUndefined();
    expect(checkPollDraft(`${family.repeat(POLL_QUESTION_MAX)}!`, ["a", "b"]).question).toBe(
      "POLL_QUESTION_TOO_LONG",
    );
    expect(checkPollDraft("q", [family.repeat(POLL_OPTION_MAX), "b"]).options).toEqual([
      undefined,
      undefined,
    ]);
    expect(checkPollDraft("q", ["x".repeat(POLL_OPTION_MAX + 1), "b"]).options[0]).toBe(
      "POLL_OPTION_TOO_LONG",
    );
    // Runs of blank space count as one, as stored.
    expect(pollText("  どっち　　が \n いい？ ")).toBe("どっち が いい？");
    expect(checkPollDraft(`a${" ".repeat(200)}b`, ["a", "b"]).question).toBeUndefined();
  });

  it("refuse an option the same as an earlier one, as stored, before anything is sent", () => {
    const check = checkPollDraft("どっち？", ["ねこ", "いぬ", " ねこ ", ""]);
    expect(check.options).toEqual([undefined, undefined, "POLL_OPTION_DUPLICATE", undefined]);
    expect(check.ready).toBe(false);
  });

  it("are ready with a question and two to five different options, empty ones left out", () => {
    expect(checkPollDraft("", ["a", "b"]).ready).toBe(false);
    expect(checkPollDraft("q", ["a", ""]).ready).toBe(false);
    const check = checkPollDraft(" q ", ["a", "", "b  c"]);
    expect(check.ready).toBe(true);
    expect(check.poll).toEqual({ question: "q", options: ["a", "b c"] });
  });

  it("are the server's own while the proto has none (read them from it once it does)", () => {
    expect(ruleKinds(live.CreatePollRequestSchema, "question")).toEqual([]);
    expect(ruleKinds(live.CreatePollRequestSchema, "options")).toEqual([]);
  });
});
