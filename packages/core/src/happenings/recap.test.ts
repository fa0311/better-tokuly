import { create, feed, fromDate } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { drop } from "./listing";
import { recapIn, wayMeters } from "./recap";
import type { Standing } from "./sources";

const standing: Standing = { viewerId: "me", streams: [], reels: [] };
const at = fromDate(new Date("2026-05-01T12:00:00Z"));
const actor = { id: "aoi", displayName: "Aoi" };
const points = [
  { lat: 35.66, lng: 139.7 },
  { lat: 35.67, lng: 139.7 },
  { lat: 35.67, lng: 139.71 },
];

const trip = (route: object | undefined) =>
  create(feed.HappeningSchema, {
    activity: {
      id: "trip",
      kind: "geo.trip",
      actor,
      occurredAt: at,
      where: { id: "way", point: points[0], route },
    },
    along: [
      {
        id: "n",
        kind: "note.posted",
        actor,
        occurredAt: at,
        where: { id: "w1", point: points[1] },
      },
      {
        id: "s",
        kind: "short.published",
        actor,
        occurredAt: at,
        where: { id: "w2", point: points[2] },
      },
    ],
  } as object);
const listing = [trip({ points, startedAt: at, endedAt: at })];

describe("a trip's recap", () => {
  it("is its way with what was posted on it, where it was", () => {
    const thing = recapIn(listing, "way", standing);
    expect(thing).toMatchObject({ kind: "other", at: points[2], way: { points } });
    expect(thing?.way?.along.map(({ id, at: spot }) => [id, spot])).toEqual([
      ["activity:n", points[1]],
      ["activity:s", points[2]],
    ]);
  });

  it("loses what is taken back on the way, and is gone when it is taken back itself", () => {
    const less = recapIn(drop(listing, "w1"), "way", standing);
    expect(less?.way?.along.map(({ id }) => id)).toEqual(["activity:s"]);
    expect(recapIn(drop(listing, "way"), "way", standing)).toBeNull();
  });

  it("is none without a way to draw", () => {
    expect(recapIn([trip(undefined)], "way", standing)).toBeNull();
    expect(recapIn([trip({ points: points.slice(0, 1) })], "way", standing)).toBeNull();
  });

  it("measures the way, not the distance of its ends", () => {
    expect(wayMeters(points)).toBeGreaterThan(2_000);
    expect(wayMeters(points)).toBeLessThan(2_050);
    expect(wayMeters([])).toBe(0);
  });
});
