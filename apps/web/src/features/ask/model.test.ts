import { localized } from "@tokuly/core/quest";
import { describe, expect, it } from "vitest";
import { parsePendingAsk } from "./guest-return";
import { parseMutedWords } from "./model";

describe("localized", () => {
  const text = { ja: "一番おしゃれな人は？", en: "Who has the best style?" } as never;
  it("picks the language the app is shown in", () => {
    expect(localized(text, "ja")).toBe("一番おしゃれな人は？");
    expect(localized(text, "en-US")).toBe("Who has the best style?");
  });
  it("falls back to the other language, and to nothing", () => {
    expect(localized({ ja: "", en: "Only English" } as never, "ja")).toBe("Only English");
    expect(localized(undefined, "ja")).toBe("");
  });
});

describe("parseMutedWords", () => {
  it("splits on commas of either width and line breaks, dropping blanks and repeats", () => {
    expect(parseMutedWords("きらい, うざい、きらい\n ばか ，")).toEqual([
      "きらい",
      "うざい",
      "ばか",
    ]);
    expect(parseMutedWords("  ")).toEqual([]);
  });
});

describe("parsePendingAsk", () => {
  const now = 1_800_000_000_000;
  const stored = (value: object) => JSON.stringify(value);

  it("reads a fresh entry", () => {
    expect(
      parsePendingAsk(stored({ handle: "alice", text: "好きな色は？", at: now - 60_000 }), now),
    ).toEqual({ handle: "alice", text: "好きな色は？" });
  });
  it("forgets an entry after a quarter of an hour, and one from the future", () => {
    expect(
      parsePendingAsk(stored({ handle: "alice", text: "まだ？", at: now - 14 * 60_000 }), now),
    ).not.toBeNull();
    expect(
      parsePendingAsk(stored({ handle: "alice", text: "まだ？", at: now - 16 * 60_000 }), now),
    ).toBeNull();
    expect(
      parsePendingAsk(stored({ handle: "alice", text: "まだ？", at: now + 1000 }), now),
    ).toBeNull();
  });
  it("has nothing to bring back when nothing was written", () => {
    expect(parsePendingAsk(stored({ handle: "alice", text: "", at: now }), now)).toBeNull();
    expect(parsePendingAsk(stored({ handle: "alice", text: "  \n", at: now }), now)).toBeNull();
    expect(parsePendingAsk(stored({ handle: "alice", at: now }), now)).toBeNull();
  });
  it("refuses anything that is not a handle (the value becomes part of an address)", () => {
    expect(parsePendingAsk(stored({ handle: "../admin", text: "x", at: now }), now)).toBeNull();
    expect(parsePendingAsk(stored({ handle: 42, text: "x", at: now }), now)).toBeNull();
    expect(parsePendingAsk("not json", now)).toBeNull();
    expect(parsePendingAsk(null, now)).toBeNull();
  });
});
