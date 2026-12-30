import { describe, expect, it } from "vitest";
import { draftKey, isOfTalk, staysInMemory } from ".";

describe("draftKey", () => {
  it("tells apart everything that is written to or answered", () => {
    const post = { type: 3, id: "a" };
    const keys = [
      draftKey.talk("a", false),
      draftKey.talk("a", true),
      draftKey.comment(post),
      draftKey.comment({ type: 4, id: "a" }),
      draftKey.comment(post, { id: "a" }),
      draftKey.thread("a"),
      draftKey.live("a"),
      draftKey.party("a"),
      draftKey.passing("story", "a"),
      draftKey.passing("moment", "a"),
      draftKey.question("a"),
      draftKey.answer("a"),
      draftKey.prompt("a"),
      draftKey.joining("a", "b"),
      draftKey.joining("a", "c"),
      draftKey.refusal("a"),
      draftKey.message({ id: "a", conversationId: "b" }, false),
      draftKey.note({}),
      draftKey.note({ replyTo: { id: "a" } }),
      draftKey.note({ quote: { id: "a" } }),
      draftKey.note({ channelId: "a" }),
      draftKey.here,
    ];
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("writes nothing of a secret talk to the device", () => {
    expect(staysInMemory(draftKey.talk("a", true))).toBe(true);
    expect(staysInMemory(draftKey.talk("a", false))).toBe(false);
  });

  it("knows which are of a talk: its words and the changes to its messages", () => {
    for (const secret of [false, true]) {
      expect(isOfTalk(draftKey.talk("a", secret), "a")).toBe(true);
      expect(isOfTalk(draftKey.message({ id: "m", conversationId: "a" }, secret), "a")).toBe(true);
      expect(isOfTalk(draftKey.message({ id: "a", conversationId: "b" }, secret), "a")).toBe(false);
      expect(isOfTalk(draftKey.talk("ab", secret), "a")).toBe(false);
    }
    expect(isOfTalk(draftKey.thread("a"), "a")).toBe(false);
  });
});
