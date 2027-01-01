import { create, notes } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { linkText, noteFigures } from "./shown";

describe("an address in a note", () => {
  it("is shown whole when it is short and cut when it is long", () => {
    expect(linkText("https://example.com/a")).toBe("example.com/a");
    const cut = linkText(`https://example.com/${"a".repeat(60)}`);
    expect(cut).toHaveLength(37);
    expect(cut.endsWith("…")).toBe(true);
  });
});

it("says how often the note was liked, renoted, quoted and seen, and nothing nobody did yet", () => {
  const note = create(notes.NoteSchema, {
    counters: { likeCount: 2n, renoteCount: 0n, quoteCount: 1n, viewCount: 40n },
  });
  expect(noteFigures(note)).toEqual([
    { key: "likes", count: 2 },
    { key: "quotes", count: 1 },
    { key: "views", count: 40 },
  ]);
  expect(noteFigures(create(notes.NoteSchema, {}))).toEqual([]);
});
