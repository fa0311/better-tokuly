import { community, create } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { communityHandleCheck, communityOffers } from "./boards";
import { waitingInCommunities } from "./model";
import { boardOf } from "./queries";

const thread = (id: string) => create(community.ThreadSchema, { id });

describe("a board", () => {
  it("has the first page's pinned threads, and each thread once", () => {
    const board = boardOf([
      { pinned: [thread("p")], items: [thread("a"), thread("b")], nextCursor: "2" },
      { pinned: [], items: [thread("b"), thread("c")], nextCursor: "" },
    ]);
    expect(board.pinned?.map(({ id }) => id)).toEqual(["p"]);
    expect(board.threads?.map(({ id }) => id)).toEqual(["a", "b", "c"]);
    expect(boardOf(undefined)).toEqual({ pinned: undefined, threads: undefined });
  });
});

it("counts a community with something unread once, and all that waits for its staff", () => {
  const mine = [
    { hasUnread: true, pendingRequestCount: 2, reviewQueueCount: 3 },
    { hasUnread: false },
    { hasUnread: true },
  ].map((viewer) => create(community.CommunitySchema, { viewer }));
  expect(waitingInCommunities(mine)).toBe(7);
  expect(waitingInCommunities(undefined)).toBe(0);
});

it("says why a handle cannot be taken", async () => {
  const ask = (answer: object) =>
    communityHandleCheck(() => ({ checkHandle: async () => answer }) as never)(
      "town",
      new AbortController().signal,
    );
  expect(await ask({ available: true, reason: "" })).toBeUndefined();
  expect(await ask({ available: false, reason: "HANDLE_TAKEN" })).toBe("HANDLE_TAKEN");
  expect(await ask({ available: false, reason: "" })).toBe("HANDLE_INVALID");
});

it("offers a thread where the viewer may post in a channel", () => {
  const c = create(community.CommunitySchema, {
    handle: "town",
    visibility: community.CommunityVisibility.PUBLIC,
    viewer: {
      status: community.MembershipStatus.MEMBER,
      permissions: [community.Permission.POST],
    },
  });
  const dimmed = (canPost: boolean) => {
    const { front, more } = communityOffers(
      c,
      [create(community.ChannelSchema, { canPost })],
      "web",
    );
    return [...front, ...more].some(({ id, dimmed }) => id === "thread" && !dimmed);
  };
  expect(dimmed(true)).toBe(true);
  expect(dimmed(false)).toBe(false);
});
