import type { search } from "@tokuly/api";
import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { titledPerson } from "./results";
import { blockedTermNoteRule, blockedTermRule, parseSynonyms, synonymsRule } from "./rules";

const refusal = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

describe("the words of a synonym group", () => {
  it("are separated by commas, 読点 or line breaks", () => {
    expect(parseSynonyms("スタンプ, ステッカー、sticker\nシール")).toEqual([
      "スタンプ",
      "ステッカー",
      "sticker",
      "シール",
    ]);
  });

  it("keep spaces inside a word, and drop blanks and repeats", () => {
    expect(parseSynonyms(" ice cream ,, アイス\n\nIce Cream,アイス ")).toEqual([
      "ice cream",
      "アイス",
    ]);
    expect(parseSynonyms("  \n , ")).toEqual([]);
  });

  it("are 2 to 20 words of 64 characters", () => {
    expect(refusal(synonymsRule, "a, b")).toBeUndefined();
    for (const bad of [
      "",
      "a",
      "a, A",
      `a, ${"b".repeat(65)}`,
      Array.from({ length: 21 }, (_, i) => `w${i}`).join(","),
    ])
      expect(refusal(synonymsRule, bad), bad).toBe("SYNONYMS_INVALID");
  });
});

describe("a blocked term", () => {
  it("is 1 to 64 characters, with a note of up to 200", () => {
    expect(refusal(blockedTermRule, " ")).toBe("TERM_INVALID");
    expect(refusal(blockedTermRule, "あ".repeat(64))).toBeUndefined();
    expect(refusal(blockedTermRule, "あ".repeat(65))).toBe("TERM_INVALID");
    expect(refusal(blockedTermNoteRule, "")).toBeUndefined();
    expect(refusal(blockedTermNoteRule, "あ".repeat(201))).toBe("NOTE_TOO_LONG");
  });
});

describe("a person among the results", () => {
  const hit = { title: "Aoi Old", titleSegments: [] } as unknown as search.SearchHit;
  it("is titled as the index matched while that is their name, else with the name they have now", () => {
    expect(titledPerson(hit, " Aoi  Old")).toBe(hit);
    expect(titledPerson(hit, "")).toBe(hit);
    expect(titledPerson(hit, "Aoi New")).toEqual({ title: "Aoi New", titleSegments: [] });
  });
});
