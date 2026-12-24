import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { create, social } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { friendPinTold, mapFriendsQuery } from "./friends";
import { mapKeys } from "./keys";

const listing = (...ids: string[]) =>
  create(social.ListFriendsResponseSchema, { friends: ids.map((id) => ({ user: { id } })) });

/** A map on screen, whose friends are read by `listFriends`. */
function openMap(listFriends: () => Promise<social.ListFriendsResponse>) {
  const queryClient = new QueryClient();
  const read = vi.fn(listFriends);
  new QueryObserver(
    queryClient,
    mapFriendsQuery(() => ({ listFriends: read }) as never),
  ).subscribe(() => {});
  const held = () =>
    queryClient.getQueryData<social.Friend[]>(mapKeys.friends)?.map(({ user }) => user?.id);
  return { queryClient, read, held };
}

describe("a pin pushed to an open map", () => {
  it("of somebody who became a friend on another device brings the friend", async () => {
    let friends = ["aoi"];
    const { queryClient, held } = openMap(async () => listing(...friends));
    await vi.waitFor(() => expect(held()).toEqual(["aoi"]));
    friends = ["aoi", "ren"];
    friendPinTold(queryClient, "ren", 4n);
    await vi.waitFor(() => expect(held()).toEqual(["aoi", "ren"]));
  });

  it("of a friend it knows reads nothing", async () => {
    const { queryClient, read, held } = openMap(async () => listing("aoi"));
    await vi.waitFor(() => expect(held()).toEqual(["aoi"]));
    friendPinTold(queryClient, "aoi", 0n);
    friendPinTold(queryClient, "aoi", 5n);
    expect(read).toHaveBeenCalledTimes(1);
  });

  it("replaces a read older than the friendship, and waits for one otherwise", async () => {
    const answers: ((ids: string[]) => void)[] = [];
    const { queryClient, read, held } = openMap(
      () => new Promise((resolve) => answers.push((ids) => resolve(listing(...ids)))),
    );
    await vi.waitFor(() => expect(answers).toHaveLength(1));
    friendPinTold(queryClient, "ren", 0n);
    expect(read).toHaveBeenCalledTimes(1);
    friendPinTold(queryClient, "ren", 4n);
    await vi.waitFor(() => expect(answers).toHaveLength(2));
    answers[1]?.(["aoi", "ren"]);
    answers[0]?.(["aoi"]);
    await vi.waitFor(() => expect(held()).toEqual(["aoi", "ren"]));
  });
});
