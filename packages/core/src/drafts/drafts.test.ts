import { describe, expect, it } from "vitest";
import { draftKey, staysInMemory } from ".";
import { type DraftedKind, isAbout, notesOf, talkOf } from "./gone";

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
      expect(talkOf(draftKey.talk("a", secret))).toBe("a");
      expect(talkOf(draftKey.message({ id: "m", conversationId: "a" }, secret))).toBe("a");
    }
    for (const key of [draftKey.thread("a"), draftKey.here, draftKey.change("reply", "a")])
      expect(talkOf(key)).toBeUndefined();
  });

  it("knows which go with what is gone, and no other's", () => {
    const thing = { id: "a" };
    const post = { type: 3, id: "a" };
    const about: Record<DraftedKind, string[]> = {
      talk: [
        draftKey.talk("a", false),
        draftKey.talk("a", true),
        draftKey.message({ id: "m", conversationId: "a" }, false),
        draftKey.message({ id: "m", conversationId: "a" }, true),
      ],
      message: [
        draftKey.message({ id: "a", conversationId: "b" }, false),
        draftKey.message({ id: "a", conversationId: "b" }, true),
      ],
      comment: [draftKey.comment(post, thing), draftKey.change("comment", "a")],
      thread: [draftKey.thread("a")],
      reply: [draftKey.change("reply", "a")],
      note: [draftKey.note({ replyTo: thing }), draftKey.note({ quote: thing })],
      story: [draftKey.passing("story", "a")],
      moment: [draftKey.passing("moment", "a")],
    };
    const others = [
      draftKey.comment(post),
      draftKey.question("a"),
      draftKey.note({ channelId: "a" }),
      draftKey.note({}),
    ];
    const all = [...Object.values(about).flat(), ...others];
    for (const [kind, keys] of Object.entries(about)) {
      expect(all.filter((key) => isAbout(key, kind as DraftedKind, "a"))).toEqual(keys);
      expect(all.some((key) => isAbout(key, kind as DraftedKind, "z"))).toBe(false);
    }
  });
});

describe("notesOf", () => {
  it("names the notes answered or quoted, each once, and no other draft", () => {
    expect(
      notesOf([
        draftKey.note({ quote: { id: "b" } }),
        draftKey.note({}),
        draftKey.note({ channelId: "c" }),
        draftKey.here,
        draftKey.thread("t"),
        draftKey.note({ replyTo: { id: "a" } }),
        draftKey.note({ replyTo: { id: "b" } }),
      ]),
    ).toEqual(["b", "a"]);
  });
});
