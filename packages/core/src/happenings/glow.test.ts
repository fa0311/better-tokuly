import { common, create } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { badgeLook } from "./badge";
import { hotSpots } from "./glow";
import type { Happening } from "./model";

const HERE = { lat: 35.6595, lng: 139.7005 };
let count = 0;
const thing = (userId: string, more: Partial<Happening> = {}): Happening => ({
  id: `thing${++count}`,
  kind: "post",
  user: create(common.UserSummarySchema, { id: userId }),
  at: HERE,
  startedAt: count,
  path: "",
  emoji: "📝",
  title: "",
  ...more,
});

describe("where much is happening", () => {
  it("takes several things of several people", () => {
    expect(hotSpots([thing("aoi"), thing("ren")])).toEqual([]);
    expect(hotSpots([thing("aoi"), thing("aoi"), thing("aoi")])).toEqual([]);
    const [spot, ...others] = hotSpots([thing("aoi"), thing("aoi"), thing("ren")]);
    expect(others).toEqual([]);
    expect(spot?.lat).toBeCloseTo(HERE.lat, 9);
    expect(spot?.lng).toBeCloseTo(HERE.lng, 9);
  });

  it("is stronger with more, up to its most", () => {
    const strength = (many: number) =>
      hotSpots(Array.from({ length: many }, (_, index) => thing(`user${index}`)))[0]?.strength ?? 0;
    expect(strength(6)).toBeGreaterThan(strength(3));
    expect(strength(12)).toBeCloseTo(1, 9);
    expect(strength(60)).toBe(1);
  });

  it("counts neither who is only at their pin nor a plan that is ahead", () => {
    const flag = thing("aoi", { kind: "plan" });
    const call = thing("ren", { kind: "together", at: "pin" });
    expect(hotSpots([thing("aoi"), thing("ren"), flag, call])).toEqual([]);
  });

  it("keeps streets apart, and one place together however large it is", () => {
    const away = { lat: HERE.lat + 0.003, lng: HERE.lng };
    const there = [thing("aoi", { at: away }), thing("ren", { at: away })];
    expect(hotSpots([thing("aoi"), thing("ren"), ...there])).toEqual([]);
    const park = { where: { id: "w", is: "place" as const, placeId: "park" } };
    expect(
      hotSpots([
        thing("aoi", park),
        thing("ren", { ...park, at: away }),
        thing("mio", { ...park, at: away }),
      ]),
    ).toHaveLength(1);
  });

  it("is only the strongest of very many", () => {
    const street = (index: number) => ({ at: { lat: HERE.lat + index * 0.01, lng: HERE.lng } });
    const shown = Array.from({ length: 20 }, (_, index) =>
      ["aoi", "ren", "mio", ...(index === 19 ? ["yui"] : [])].map((id) => thing(id, street(index))),
    ).flat();
    const spots = hotSpots(shown);
    expect(spots).toHaveLength(12);
    expect(spots[0]?.lat).toBeCloseTo(street(19).at.lat, 9);
  });

  it("does not depend on the order it is told in", () => {
    const shown = [thing("aoi"), thing("ren"), thing("mio")];
    expect(hotSpots([...shown].reverse())).toEqual(hotSpots(shown));
  });
});

describe("a badge", () => {
  it("tells the kinds apart by shape and colour together", () => {
    const looks = (
      [
        { kind: "live" },
        { kind: "together" },
        { kind: "plan" },
        { kind: "other" },
        { kind: "story" },
        { post: { kind: "note", id: "n" } },
        { post: { kind: "video", id: "v" } },
        { post: { kind: "moment", id: "m" } },
      ] satisfies Partial<Happening>[]
    ).map((more) => badgeLook(thing("aoi", more)));
    expect(new Set(looks.map(({ tone, shape }) => `${tone} ${shape}`)).size).toBe(looks.length);
  });

  it("shows the picture of what was made, and none of a stream", () => {
    const picture = "https://media/p.jpg";
    expect(badgeLook(thing("aoi", { picture })).picture).toBe(picture);
    expect(badgeLook(thing("aoi", { kind: "live", picture })).picture).toBeUndefined();
  });
});
