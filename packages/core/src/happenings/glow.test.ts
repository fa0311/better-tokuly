import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { common, create, feed, plans } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { badgeLook } from "./badge";
import { hotSpots } from "./glow";
import type { Happening } from "./model";
import { entryHappening, planHappenings } from "./sources";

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

  it("does not count who is only at their pin", () => {
    const call = thing("ren", { kind: "together", at: "pin" });
    expect(hotSpots([thing("aoi"), thing("ren"), call])).toEqual([]);
  });

  it("counts a plan for those who were there, and not while it is ahead, as its flag or as what somebody made", () => {
    const entry = (kind: string, id: string) =>
      entryHappening(
        create(feed.ActivitySchema, {
          id: `${kind}${id}`,
          kind,
          actor: { id },
          where: { point: HERE },
        }),
      ) as Happening;
    const made = [entry("plans.created", "aoi"), entry("plans.created", "ren")];
    const [flag] = planHappenings(
      [
        create(plans.PlanSchema, {
          id: "p",
          place: { location: HERE },
          time: { start: { case: "startAt", value: timestampFromMs(0) } },
        }),
      ],
      "Asia/Tokyo",
    ) as [Happening];
    expect(hotSpots([...made, entry("plans.created", "mio")])).toEqual([]);
    expect(hotSpots([thing("aoi"), thing("ren"), ...made, flag])).toEqual([]);
    for (const kind of ["plans.attended", "community.event_attended"])
      expect(hotSpots(["aoi", "ren", "mio"].map((id) => entry(kind, id)))).toHaveLength(1);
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
