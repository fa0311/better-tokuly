import { QueryClient } from "@tanstack/query-core";
import { common } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import { engagementKeys } from "./keys";
import { DEFAULT_RULES, type Engagement, LIKE } from "./model";
import { changeReaction, reactionLabel } from "./react";

const subject = { type: common.SubjectType.NOTE, id: "short" };
const key = engagementKeys.subject(subject);
const before: Engagement = {
  subjectId: "uuid",
  likeCount: 2,
  dislikeCount: 0,
  emojiCounts: [],
  emojiTotal: 0,
  distinctEmoji: 0,
  viewerReactions: [],
  rules: DEFAULT_RULES,
  commentCount: 0,
  apart: { likes: 0, comments: 0, emoji: {} },
  bookmarkCount: 0,
  shareCount: 0,
  bookmarked: false,
  interactionsEnabled: true,
  whereId: "",
  whereReadNumber: 0n,
};

function setUp(answer: () => Promise<object>) {
  const queryClient = new QueryClient();
  queryClient.setQueryData(key, before);
  queryClient.setQueryData(engagementKeys.reactors(subject, ""), []);
  queryClient.setQueryData(engagementKeys.myReactions, []);
  const calls = { setReaction: vi.fn(answer), removeReaction: vi.fn(answer) };
  const stale = (queryKey: readonly unknown[]) =>
    queryClient.getQueryState(queryKey)?.isInvalidated;
  return { queryClient, calls, client: calls as never, stale };
}

it("shows a reaction at once, tells of it, and has the lists it is in read again", async () => {
  const { queryClient, client, stale } = setUp(async () => ({ reactions: undefined }));
  const told = vi.fn();
  const done = changeReaction(queryClient, client, subject, { add: LIKE }, told);
  await vi.waitFor(() => expect(told).toHaveBeenCalledWith("uuid", LIKE));
  await done;
  expect(stale(engagementKeys.reactors(subject, ""))).toBe(true);
  expect(stale(engagementKeys.myReactions)).toBe(true);
});

it("puts a refused one back, reads the numbers again and throws", async () => {
  const { queryClient, client, stale } = setUp(async () => {
    throw new Error("refused");
  });
  await expect(changeReaction(queryClient, client, subject, { add: LIKE })).rejects.toThrow(
    "refused",
  );
  expect(queryClient.getQueryData(key)).toEqual(before);
  expect(stale(key)).toBe(true);
  expect(stale(engagementKeys.myReactions)).toBe(false);
});

it("asks nothing where nothing changes", async () => {
  const { queryClient, calls, client } = setUp(async () => ({}));
  queryClient.setQueryData(key, { ...before, viewerReactions: [LIKE] });
  await changeReaction(queryClient, client, subject, { add: LIKE });
  expect(calls.setReaction).not.toHaveBeenCalled();
});

it("reads a custom emoji out by its shortcode", () => {
  expect(reactionLabel("🎉")).toBe("🎉");
  expect(reactionLabel("id", { name: "neko" })).toBe(":neko:");
});
