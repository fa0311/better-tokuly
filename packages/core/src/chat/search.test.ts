import { chat, create } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { canSearchAll, conversationHits, hasMoreHits, hitCount } from "./search";

const page = (...ids: string[]) =>
  create(chat.SearchAllMessagesResponseSchema, {
    conversations: ids.map((id) => ({ conversation: { id }, messages: [{ id: `${id}-m` }] })),
  });

describe("searching every conversation", () => {
  it("needs two characters, or one that is a word by itself", () => {
    for (const query of ["駅", "🎂", "ab", "ねこ", " 犬 ", "é"])
      expect(canSearchAll(query), query).toBe(true);
    for (const query of ["", "  ", "a", " a ", "1", "は", "ア", "ー", "。", "！"])
      expect(canSearchAll(query), query).toBe(false);
  });

  it("shows a conversation once, where it was found first", () => {
    const found = conversationHits([page("a", "b"), page("b", "c")]);
    expect(found.map((hits) => hits.conversation.id)).toEqual(["a", "b", "c"]);
    expect(conversationHits(undefined)).toEqual([]);
  });

  it("counts up to nine and says when there is more to see", () => {
    const hits = (count: number, shown: number) =>
      create(chat.ConversationHitsSchema, {
        count,
        messages: Array.from({ length: shown }, () => ({})),
      });
    expect(hitCount(hits(3, 3))).toBe("3");
    expect(hitCount(hits(9, 3))).toBe("9");
    expect(hitCount(hits(10, 3))).toBe("9+");
    expect(hasMoreHits(hits(3, 3))).toBe(false);
    expect(hasMoreHits(hits(4, 3))).toBe(true);
  });
});
