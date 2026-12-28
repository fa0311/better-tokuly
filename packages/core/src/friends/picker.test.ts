import { create, identity, social } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import {
  circleCandidatesToPick,
  friendsToPick,
  inParts,
  othersFound,
  peopleAtHand,
  peoplePages,
  pickedAfter,
} from "./picker";

const user = (id: string, displayName = id) =>
  create(social.FriendSchema, { user: { id, handle: id, displayName } }).user!;
const [aoi, ren, yui] = [user("aoi", "あおい"), user("ren"), user("yui")];

describe("where the people come from", () => {
  it("is every page of the friends found", async () => {
    const listFriends = vi.fn(async () =>
      create(social.ListFriendsResponseSchema, {
        friends: [{ user: aoi, nickname: "あお" }, {}],
        page: { nextCursor: "2" },
      }),
    );
    const pages = peoplePages(
      friendsToPick(() => ({ listFriends }) as never),
      "a",
    );
    const page = await pages.queryFn({ pageParam: "1" });
    expect(listFriends).toHaveBeenCalledWith({ query: "a", page: { limit: 100, cursor: "1" } });
    expect(page.people).toMatchObject([{ user: aoi, nickname: "あお", friend: true }]);
    expect(pages.getNextPageParam(page)).toBe("2");
  });

  it("says who is in a circle already", async () => {
    const client = {
      listCircleCandidates: async () =>
        create(social.ListCircleCandidatesResponseSchema, {
          candidates: [
            { user: aoi, friend: true, member: true },
            { user: ren, follower: true },
          ],
        }),
    };
    const { people, next } = await circleCandidatesToPick(() => client as never, "c1").page("", "");
    expect(people.map(({ taken }) => taken)).toEqual([true, false]);
    expect(next).toBeUndefined();
  });

  it("is searched on the device when it is at hand", async () => {
    const source = peopleAtHand("meet", [{ user: aoi, nickname: "あーちゃん" }, { user: ren }]);
    const found = async (query: string) =>
      (await source.page(query, "")).people.map((person) => person.user.id);
    expect(await found("")).toEqual(["aoi", "ren"]);
    expect(await found("REN")).toEqual(["ren"]);
    expect(await found("ちゃん")).toEqual(["aoi"]);
    expect(source.key("a")).not.toEqual(peopleAtHand("meet", [{ user: ren }]).key("a"));
  });

  it("is, for everybody, whoever else was found", () => {
    const found = create(identity.SearchUsersResponseSchema, {
      results: [{ user: aoi }, { user: ren }, { user: yui }],
    });
    const ids = (withMe?: boolean) =>
      othersFound(found, [{ user: aoi }], "yui", withMe).map((person) => person.user.id);
    expect(ids()).toEqual(["ren"]);
    expect(ids(true)).toEqual(["ren", "yui"]);
  });
});

describe("a tap", () => {
  it("picks and lets go, up to the limit", () => {
    expect(pickedAfter([aoi], ren, {})).toEqual([aoi, ren]);
    expect(pickedAfter([aoi, ren], aoi, { limit: 2 })).toEqual([ren]);
    expect(pickedAfter([aoi, ren], yui, { limit: 2 })).toBeNull();
  });

  it("picks one instead of the other, and none again", () => {
    expect(pickedAfter([aoi], ren, { single: true })).toEqual([ren]);
    expect(pickedAfter([aoi], aoi, { single: true })).toEqual([]);
  });
});

it("hands over many in as many calls as the contract needs", async () => {
  const send = vi.fn(async (userIds: string[]) => userIds.length);
  expect(await inParts([aoi, ren, yui], 2, send)).toBe(1);
  expect(send.mock.calls).toEqual([[["aoi", "ren"]], [["yui"]]]);
});
