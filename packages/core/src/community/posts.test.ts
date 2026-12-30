import { community, create } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { authorMarks, threadCard } from "./posts";

it("says 'you' only where nothing else tells the viewer a post is theirs", () => {
  const pseudonym = create(community.PseudonymSchema, {});
  expect(authorMarks({ mine: true })).toEqual([]);
  expect(authorMarks({ pseudonym, mine: false })).toEqual(["anonymous"]);
  expect(authorMarks({ pseudonym, mine: true })).toEqual(["anonymous", "mine"]);
});

describe("the card of a thread", () => {
  const card = (thread: Parameters<typeof create<typeof community.ThreadSchema>>[1]) =>
    threadCard(create(community.ThreadSchema, thread));

  it("counts the new replies, or says that the thread is new", () => {
    expect(card({ viewer: { unread: true, unreadReplyCount: 2 } }).unread).toEqual({
      label: "thread.unreadReplies",
      count: 2,
    });
    expect(card({ viewer: { unread: true } }).unread?.label).toBe("thread.new");
    expect(card({ viewer: { unread: false } }).unread).toBeUndefined();
    expect(card({}).unread).toBeUndefined();
  });

  it("names its state, three of its tags and its likes", () => {
    const shown = card({
      pinned: true,
      locked: true,
      state: community.PostState.HIDDEN,
      tags: ["a", "b", "c", "d"],
      likeCount: 5n,
    });
    expect(shown.flags).toEqual(["pinned", "locked", "hidden"]);
    expect(shown.tags).toEqual(["a", "b", "c"]);
    expect(shown.likes).toBe(5);
    expect(shown.voters).toBeUndefined();
  });
});
