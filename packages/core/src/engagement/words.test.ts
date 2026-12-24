import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { blockedWordsRule, newWords, parseBlockedWords } from "./rules";

const refusal = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

describe("words that hold a comment", () => {
  it("are typed several at once, each once", () => {
    expect(parseBlockedWords("a, b、a\n c d ,,")).toEqual(["a", "b", "c d"]);
    expect(newWords(["A", "b"], ["a"])).toEqual(["b"]);
  });

  it("are up to 50 characters each and 200 in all", () => {
    const held = Array.from({ length: 199 }, (_, i) => `w${i}`);
    expect(refusal(blockedWordsRule([]), "あ".repeat(50))).toBeUndefined();
    expect(refusal(blockedWordsRule([]), "あ".repeat(51))).toBe("BLOCKED_WORDS_INVALID");
    expect(refusal(blockedWordsRule(held), "new, w1")).toBeUndefined();
    expect(refusal(blockedWordsRule(held), "new, newer")).toBe("BLOCKED_WORDS_INVALID");
  });
});
