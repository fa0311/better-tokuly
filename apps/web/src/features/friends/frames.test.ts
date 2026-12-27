import { QueryClient } from "@tanstack/react-query";
import { create, social } from "@tokuly/api";
import { communityKeys } from "@tokuly/core/community";
import { searchKeys } from "@tokuly/core/search";
import { describe, expect, it, vi } from "vitest";
import { relationChanged } from "#/seams/relation-changed";
import { applySocialEvent } from "./frames";

vi.mock("#/seams/relation-changed", () => ({ relationChanged: vi.fn() }));

/** What only a block hides, loaded in this tab. */
function loaded() {
  const queryClient = new QueryClient();
  const results = searchKeys.results("aoi", 0, undefined, undefined);
  queryClient.setQueryData(results, { pages: [{ hits: [] }], pageParams: [""] });
  queryClient.setQueryData(communityKeys.ofUser("ex"), []);
  return { queryClient, keys: [results, communityKeys.ofUser("ex")] };
}

describe("pushes about people the viewer no longer sees", () => {
  it("a block the viewer made in another tab or on another device forgets what only a block hides", () => {
    const { queryClient, keys } = loaded();
    applySocialEvent(queryClient, { case: "blockedUserId", value: "ex" });
    for (const key of keys) expect(queryClient.getQueryData(key)).toBeUndefined();
  });

  it("an ended friendship does not: to the person blocked, a block looks like an unfriend", () => {
    const { queryClient, keys } = loaded();
    applySocialEvent(queryClient, { case: "friendRemovedUserId", value: "ex" });
    for (const key of keys) expect(queryClient.getQueryData(key)).toBeDefined();
  });
});

describe("pushes that change whom the viewer sees", () => {
  it.each([
    { case: "blockedUserId", value: "ex" },
    { case: "friendRemovedUserId", value: "ex" },
    { case: "friendRequestAccepted", value: create(social.FriendSchema) },
    { case: "followRequestApproved", value: create(social.FollowEntrySchema) },
  ] as const)("$case: numbers beside lists are read again", (event) => {
    vi.mocked(relationChanged).mockClear();
    applySocialEvent(new QueryClient(), event);
    expect(relationChanged).toHaveBeenCalledTimes(1);
  });

  it("a request that only arrived changes nobody the viewer sees", () => {
    vi.mocked(relationChanged).mockClear();
    applySocialEvent(new QueryClient(), {
      case: "friendRequestReceived",
      value: create(social.FriendRequestSchema),
    });
    expect(relationChanged).not.toHaveBeenCalled();
  });
});
