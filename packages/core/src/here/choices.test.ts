import { common, create, geo } from "@tokuly/api";
import type { TFunction } from "i18next";
import { describe, expect, it } from "vitest";
import type { FoundPlace } from "../places";
import { FOUND, placeChoices } from "./choices";

const t = ((key: string, words?: { name?: string }) =>
  words?.name ? `${key}:${words.name}` : key) as unknown as TFunction<"places">;

const here = { lat: 35.7, lng: 139.7 };
const place = (id: string, center = here, visibility = common.Visibility.PUBLIC) =>
  create(geo.PlaceSearchResultSchema, {
    place: { id, name: id, ownerId: "someone", emoji: "☕", center, radiusMeters: 50, visibility },
  });
const found: FoundPlace = {
  placeId: "cafe",
  name: "カフェ",
  address: "",
  emoji: "☕",
  mine: false,
  named: true,
  location: here,
  friendsVisited: [],
};

const keys = (known: Parameters<typeof placeChoices>[1]) =>
  placeChoices(t, known).map(({ key }) => key);

describe("where it can be", () => {
  it("offers where the device is first, then the places it is at", () => {
    const far = place("far", { lat: 36, lng: 139.7 });
    expect(keys({ position: here, around: [place("cafe"), far] })).toEqual(["here", "cafe"]);
  });

  it("puts the place looked for first, and once", () => {
    expect(keys({ position: here, around: [place("cafe"), place("park")], found })).toEqual([
      FOUND,
      "here",
      "park",
    ]);
  });

  it("offers nothing around while nobody knows where the device is", () => {
    expect(keys({ around: [place("cafe")] })).toEqual([]);
    expect(keys({ given: { ...here, name: "駅前" }, around: [place("cafe")] })).toEqual(["given"]);
  });

  it("does not pass on someone else's place for friends", () => {
    const friends = place("home", here, common.Visibility.FRIENDS);
    expect(placeChoices(t, { position: here, around: [friends] })[1]?.spot.named).toBe(false);
  });
});
