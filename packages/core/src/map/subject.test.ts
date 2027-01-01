import { QueryClient } from "@tanstack/query-core";
import { Code, ConnectError, chat, create, geo, plans, social, spaces } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import type { FoundPost } from "../happenings/find";
import { account } from "../testing/person";
import {
  dropPath,
  footprintsOf,
  footprintsPath,
  foundPath,
  mapSubject,
  planOnMapPath,
  postOf,
  postOnMapPath,
  pressedPoint,
  replayDayOf,
  replayPath,
  wherePath,
} from "./address";
import { mapKeys } from "./keys";
import { findSubject, type SubjectClients } from "./subject";

describe("the subject of a map address", () => {
  it("is the emergency before anything else, and nothing for the plain map", () => {
    expect(mapSubject({ friend: "f", sos: "s" })).toEqual({ kind: "sos", id: "s" });
    expect(mapSubject({ friend: "f" })).toEqual({ kind: "friend", id: "f" });
    expect(mapSubject({ gathering: "g" })).toEqual({ kind: "gathering", id: "g" });
    expect(mapSubject({ group: "c" })).toEqual({ kind: "group", id: "c" });
    expect(mapSubject({ place: "p", at: "1,2" })).toEqual({ kind: "place", id: "p" });
    expect(mapSubject({ sos: "", friend: ["a", "b"], source: "pwa" })).toBeNull();
  });

  it("is a point only where there is one on the map", () => {
    expect(mapSubject({ at: "35.68,-139.76" })).toEqual({ kind: "at", id: "35.68,-139.76" });
    for (const at of ["91,0", "0,181", "35.68", "35.68,", "a,b", "1,2,3", "1e1,2", " 1,2"])
      expect(mapSubject({ at })).toBeNull();
  });
});

describe("the address of a day played on the map", () => {
  it("names the day, and is about nothing else", () => {
    const query = Object.fromEntries(new URL(replayPath("2026-05-01"), "http://x").searchParams);
    expect(query).toEqual({ panel: "replay", day: "2026-05-01" });
    expect(replayDayOf(query)).toBe("2026-05-01");
    expect(mapSubject(query)).toBeNull();
    for (const day of ["today", "2026-5-1", 20260501, undefined])
      expect(replayDayOf({ day })).toBeUndefined();
  });
});

describe("the address of the map with あしあと on", () => {
  it("says whose, and reads the address everyone's had before", () => {
    const asked = (path: string) =>
      footprintsOf(Object.fromEntries(new URL(path, "http://x").searchParams));
    expect(asked(footprintsPath())).toBe("me");
    expect(asked(footprintsPath("all"))).toBe("all");
    expect(asked(footprintsPath("0198a1b2-c3d4"))).toBe("0198a1b2-c3d4");
    expect(asked("/map?panel=turf")).toBe("all");
    for (const path of ["/map", "/map?footprints=", "/map?footprints=a%20b", "/map?panel=ghost"])
      expect(asked(path)).toBeUndefined();
  });
});

describe("the address of a post on the map", () => {
  it("names the post and no place", () => {
    const path = postOnMapPath({ kind: "note", id: "0198a1b2-c3d4" });
    expect(path).toBe("/map?post=note%3A0198a1b2-c3d4");
    const asked = mapSubject({ post: "note:0198a1b2-c3d4", at: "1,2" });
    expect(asked).toEqual({ kind: "post", id: "note:0198a1b2-c3d4" });
    expect(postOf(asked?.id ?? "")).toEqual({ kind: "note", id: "0198a1b2-c3d4" });
  });

  it("is nothing for what is no post", () => {
    for (const post of ["note", "note:", "place:p1", ":p1", "note:p 1", "note:p1:x"])
      expect(mapSubject({ post })).toBeNull();
  });
});

describe("the address of where a thing is", () => {
  const read = (path: string | null) =>
    mapSubject(Object.fromEntries(new URL(path ?? "/", "http://x").searchParams));

  it("is the place, else the point, else nothing", () => {
    const location = { lat: 35.68, lng: -139.76 };
    expect(read(wherePath({ placeId: "p", location }))).toEqual({ kind: "place", id: "p" });
    expect(read(wherePath({ placeId: "", location }))).toEqual({ kind: "at", id: "35.68,-139.76" });
    expect(wherePath({ placeId: "" })).toBeNull();
  });

  it("keeps the name a point was found by, and a place its own", () => {
    const location = { lat: 35.68, lng: 139.76 };
    const at = { kind: "at", id: "35.68,139.76" };
    expect(read(foundPath({ location, name: "東京駅 & 丸の内" }))).toEqual({
      ...at,
      name: "東京駅 & 丸の内",
    });
    expect(read(foundPath({ placeId: "p", location, name: "駅" }))).toEqual({
      kind: "place",
      id: "p",
    });
    expect(mapSubject({ at: at.id, name: " " })).toEqual(at);
    expect(mapSubject({ place: "p", name: "駅" })).toEqual({ kind: "place", id: "p" });
  });

  it("holds any point somebody presses", () => {
    expect(pressedPoint(499.7600049, 35.68)).toEqual({ lat: 35.68, lng: 139.76 });
    for (const [lng, lat] of [
      [0.000001, -0.000001],
      [180, 90],
      [-539.123456789, -89.99999999],
    ] as const)
      expect(read(wherePath({ location: pressedPoint(lng, lat) }))?.kind).toBe("at");
  });
});

const sos = (id: string, userId: string) => create(geo.SosSchema, { id, user: { id: userId } });
const gathering = (id: string) => create(geo.GatheringSchema, { id, center: { lat: 1, lng: 2 } });
const running = (friends: geo.Sos[], mine?: geo.Sos) =>
  create(geo.GetActiveSosResponseSchema, { friends, mine });

/** The services as far as a test answers for them; anything else is offline. */
function server(answers: {
  sos?: geo.GetActiveSosResponse;
  friends?: string[];
  gatherings?: geo.Gathering[];
  place?: geo.Place | Code;
  plan?: plans.Plan | Code;
  drop?: geo.Drop | Code;
  post?: FoundPost;
  /** The members of a group, a page each. */
  members?: string[][] | Code;
  /** The rooms and calls somebody the viewer knows is in. */
  rooms?: spaces.TogetherPlace[];
}): SubjectClients {
  const answer = <T>(value: T | undefined) =>
    value === undefined ? Promise.reject(new Error("offline")) : Promise.resolve(value);
  return {
    post: () => answer(answers.post ?? null),
    spaces: () =>
      ({ listTogether: () => answer(answers.rooms && { places: answers.rooms }) }) as never,
    safety: () => ({ getActiveSos: () => answer(answers.sos) }),
    friends: () =>
      ({
        listFriends: () =>
          answer(
            answers.friends &&
              create(social.ListFriendsResponseSchema, {
                friends: answers.friends.map((id) => ({ user: { id } })),
              }),
          ),
      }) as never,
    locations: () =>
      ({
        listGatherings: () => answer(answers.gatherings && { gatherings: answers.gatherings }),
      }) as never,
    plans: () =>
      ({
        getPlan: () =>
          typeof answers.plan === "number"
            ? Promise.reject(new ConnectError("no", answers.plan))
            : answer(answers.plan && { plan: answers.plan }),
      }) as never,
    drops: () =>
      ({
        getDrop: () =>
          typeof answers.drop === "number"
            ? Promise.reject(new ConnectError("no", answers.drop))
            : answer(answers.drop && { drop: answers.drop }),
      }) as never,
    conversations: () =>
      ({
        listMembers: ({ page }: { page: { cursor: string } }) => {
          const { members } = answers;
          if (typeof members === "number") return Promise.reject(new ConnectError("no", members));
          const at = Number(page.cursor || "0");
          return answer(
            members &&
              create(chat.ListMembersResponseSchema, {
                members: members[at]?.map((id) => ({ user: account(id) })),
                page: { nextCursor: at + 1 < members.length ? String(at + 1) : "" },
              }),
          );
        },
      }) as never,
    places: () =>
      ({
        getPlace: () =>
          typeof answers.place === "number"
            ? Promise.reject(new ConnectError("no", answers.place))
            : answer(answers.place && { place: answers.place }),
      }) as never,
  };
}

describe("what a subject opens", () => {
  it("is what the server answers when it is opened, not what was held", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(mapKeys.sos, running([sos("a", "aoi")]));
    queryClient.setQueryData(mapKeys.gatherings, [gathering("g")]);
    queryClient.setQueryData(mapKeys.friends, [
      create(social.FriendSchema, { user: { id: "aoi" } }),
    ]);
    const now = server({
      sos: running([]),
      gatherings: [],
      friends: [],
      place: Code.NotFound,
      drop: Code.NotFound,
      plan: Code.NotFound,
    });
    for (const [kind, id] of [
      ["sos", "a"],
      ["gathering", "g"],
      ["friend", "aoi"],
      ["place", "p"],
      ["drop", "d"],
      ["plan", "p"],
      ["post", "note:n"],
    ] as const)
      expect(await findSubject(queryClient, now, { kind, id }, "me")).toBeNull();
    expect(queryClient.getQueryData(mapKeys.gatherings)).toEqual([]);
    expect(queryClient.getQueryData(mapKeys.friends)).toEqual([]);
  });

  it("is the person in need, or the panel that ends one's own SOS", async () => {
    const theirs = sos("a", "aoi");
    const now = server({ sos: running([theirs], sos("m", "me")) });
    const queryClient = new QueryClient();
    expect(await findSubject(queryClient, now, { kind: "sos", id: "a" }, "me")).toMatchObject({
      kind: "friend",
      userId: "aoi",
      sos: { id: "a" },
    });
    expect(await findSubject(queryClient, now, { kind: "sos", id: "m" }, "me")).toEqual({
      kind: "mySos",
    });
  });

  it("is a drop where it lies, sealed or not", async () => {
    const drop = create(geo.DropSchema, { id: "d", where: { point: { lat: 1, lng: 2 } } });
    expect(mapSubject(Object.fromEntries(new URL(dropPath("d"), "http://x").searchParams))).toEqual(
      {
        kind: "drop",
        id: "d",
      },
    );
    expect(
      await findSubject(new QueryClient(), server({ drop }), { kind: "drop", id: "d" }, "me"),
    ).toEqual({ kind: "drop", drop, point: { lat: 1, lng: 2 } });
  });

  it("is a plan at its place, and nothing where it has none on the map", async () => {
    const asked = mapSubject(
      Object.fromEntries(new URL(planOnMapPath("p"), "http://x").searchParams),
    );
    expect(asked).toEqual({ kind: "plan", id: "p" });
    const find = (plan: plans.Plan) =>
      findSubject(new QueryClient(), server({ plan }), { kind: "plan", id: "p" }, "me");
    const placed = create(plans.PlanSchema, {
      id: "p",
      place: { name: "公園", location: { lat: 1, lng: 2 } },
    });
    expect(await find(placed)).toEqual({ kind: "plan", plan: placed, point: { lat: 1, lng: 2 } });
    expect(await find(create(plans.PlanSchema, { id: "p", place: { name: "公園" } }))).toBeNull();
  });

  it("leaves the list it asked for with the map, which on a cold start has none yet", async () => {
    const queryClient = new QueryClient();
    const now = server({ friends: ["aoi"] });
    expect(await findSubject(queryClient, now, { kind: "friend", id: "aoi" }, "me")).toEqual({
      kind: "friend",
      userId: "aoi",
    });
    expect(queryClient.getQueryData<social.Friend[]>(mapKeys.friends)).toHaveLength(1);
  });

  it("is the friends in a group, and nothing said of its other members", async () => {
    const about = { kind: "group", id: "c" } as const;
    const find = (answers: Parameters<typeof server>[0]) =>
      findSubject(new QueryClient(), server(answers), about, "me");
    const friends = ["aoi", "ren", "elsewhere"];
    expect(
      await find({
        friends,
        members: [
          ["me", "aoi"],
          ["stranger", "ren"],
        ],
      }),
    ).toEqual({
      kind: "group",
      userIds: ["aoi", "ren"],
    });
    expect(await find({ friends, members: [["me", "stranger"]] })).toBeNull();
    expect(await find({ friends, members: Code.NotFound })).toBeNull();
    await expect(find({ friends })).rejects.toThrow("offline");
  });

  it("is the friends in a room, and nothing said of who else is in it", async () => {
    const room = (...people: [id: string, friend: boolean][]) =>
      create(spaces.TogetherPlaceSchema, {
        id: "r",
        people: people.map(([id, friend]) => ({ user: { id }, friend })),
      });
    const find = (rooms?: spaces.TogetherPlace[]) =>
      findSubject(new QueryClient(), server({ rooms }), { kind: "room", id: "r" }, "me");
    expect(mapSubject({ room: "r" })).toEqual({ kind: "room", id: "r" });
    expect(await find([room(["aoi", true], ["stranger", false])])).toEqual({
      kind: "group",
      userIds: ["aoi"],
    });
    expect(await find([room(["stranger", false])])).toBeNull();
    expect(await find([])).toBeNull();
    await expect(find()).rejects.toThrow("offline");
  });

  it("is a friend's reel or one's own, and nobody else's", async () => {
    const found = (id: string) =>
      findSubject(new QueryClient(), server({ friends: ["aoi"] }), { kind: "reel", id }, "me");
    expect(mapSubject({ reel: "aoi" })).toEqual({ kind: "reel", id: "aoi" });
    expect(await found("aoi")).toEqual({ kind: "reel", userId: "aoi" });
    expect(await found("me")).toEqual({ kind: "reel", userId: "me" });
    expect(await found("stranger")).toBeNull();
  });

  it("is a place with its point, and a point as it is", async () => {
    const queryClient = new QueryClient();
    const place = create(geo.PlaceSchema, { id: "p", center: { lat: 1, lng: 2 } });
    expect(
      await findSubject(queryClient, server({ place }), { kind: "place", id: "p" }, "me"),
    ).toEqual({ kind: "place", place });
    expect(
      await findSubject(queryClient, server({}), { kind: "at", id: "35.5,-139" }, "me"),
    ).toEqual({ kind: "at", point: { lat: 35.5, lng: -139 } });
  });

  it("without an answer is the one already shown, and otherwise a failure", async () => {
    const queryClient = new QueryClient();
    const offline = server({});
    const about = { kind: "sos", id: "a" } as const;
    await expect(findSubject(queryClient, offline, about, "me")).rejects.toThrow("offline");
    await expect(
      findSubject(queryClient, offline, { kind: "place", id: "p" }, "me"),
    ).rejects.toThrow("offline");
    queryClient.setQueryData(mapKeys.sos, running([sos("a", "aoi")]));
    expect(await findSubject(queryClient, offline, about, "me")).toMatchObject({ userId: "aoi" });
  });
});
