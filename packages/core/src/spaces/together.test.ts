import { create, spaces } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { askToJoin, takeJoin } from "./joining";
import {
  friendsInRooms,
  insideWords,
  nowChips,
  placesWithout,
  startedFrom,
  togetherChips,
  togetherEntries,
} from "./together";

const { ROOM, HANGOUT, STUDY, PARTY, CALL } = spaces.TogetherKind;
const place = (kind: number, id: string, ids: string[], more: object = {}) =>
  create(spaces.TogetherPlaceSchema, {
    kind,
    id,
    count: ids.length,
    people: ids.map((user) => ({ user: { id: user }, friend: user !== "stranger" })),
    ...more,
  });

describe("who is together", () => {
  const places = [
    place(STUDY, "study", ["aoi", "stranger"], { joined: true, count: 3 }),
    place(HANGOUT, "hangout", ["mei"], { emoji: "🍜" }),
    place(ROOM, "room", ["aoi"], { count: 12 }),
    place(HANGOUT, "other", ["mei", "ren"]),
    place(99, "newer", ["aoi"]),
  ];

  it("is every place of a known kind, under its own emoji or its kind's", () => {
    expect(togetherEntries(places).map(({ kind, emoji, more }) => [kind, emoji, more])).toEqual([
      ["study", "📚", 1],
      ["hangout", "🍜", 0],
      ["room", "🎙️", 11],
      ["hangout", "🛋️", 1],
    ]);
  });

  it("has a chip a kind, in one order, with everybody in it once", () => {
    const chips = togetherChips(togetherEntries(places));
    expect(chips.map(({ id, count }) => [id, count])).toEqual([
      ["room", 1],
      ["hangout", 2],
      ["study", 1],
    ]);
    expect(chips[1]?.people.map(({ id }) => id)).toEqual(["mei", "ren"]);
  });

  it("has a place with nobody else inside too, and a chip over the talks only for people", () => {
    const quiet = [
      place(STUDY, "left", []),
      place(PARTY, "alone", [], { joined: true, count: 1 }),
      place(PARTY, "with guests", [], { joined: true, count: 3 }),
      place(PARTY, "of a friend", ["aoi"]),
      place(PARTY, "of more", ["aoi", "mei"], { joined: true, count: 3 }),
    ];
    expect(togetherEntries(quiet).map((entry) => insideWords(entry))).toEqual([
      { key: "together.empty", count: 0 },
      { key: "together.onlyYou", count: 0 },
      { key: "together.insideCount", count: 3 },
      { key: "together.inside", count: 0 },
      { key: "together.insideMore", count: 1 },
    ]);
    expect(nowChips(quiet).map(({ id, count }) => [id, count])).toEqual([["party", 2]]);
  });

  it("says of a friend which room or hangout they are in", () => {
    expect(friendsInRooms(places).map(({ user, place }) => [user?.id, place.id])).toEqual([
      ["mei", "hangout"],
      ["aoi", "room"],
      ["mei", "other"],
      ["ren", "other"],
    ]);
  });

  it("has a group's parties and study rooms, and nobody else's", () => {
    const started = startedFrom(
      [
        place(HANGOUT, "g1", ["aoi"], { groupId: "g1" }),
        place(PARTY, "party", ["aoi"], { groupId: "g1" }),
        place(CALL, "call", ["aoi"], { groupId: "g1" }),
        place(STUDY, "study", ["mei"], { groupId: "g1" }),
        place(PARTY, "of another", ["aoi"], { groupId: "g2" }),
        place(STUDY, "of none", ["aoi"]),
      ],
      "g1",
    );
    expect(started.map(({ place }) => place.id)).toEqual(["party", "study"]);
  });

  it("loses a person, and the places only they were known in", () => {
    const left = placesWithout(
      [place(CALL, "c", ["mei"]), place(ROOM, "r", ["mei", "aoi"])],
      "mei",
    );
    expect(left.map(({ id, people }) => [id, people.length])).toEqual([["r", 1]]);
  });
});

it("joins the place that was pressed, once and soon", () => {
  askToJoin("a", 1_000);
  expect(takeJoin("b", 1_000)).toBe(false);
  expect(takeJoin("a", 2_000)).toBe(true);
  expect(takeJoin("a", 2_000)).toBe(false);
  askToJoin("a", 1_000);
  expect(takeJoin("a", 60_000)).toBe(false);
});
