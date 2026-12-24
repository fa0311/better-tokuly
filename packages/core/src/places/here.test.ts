import { create, fromDate, geo } from "@tokuly/api";
import { expect, it } from "vitest";
import { friendsAt } from "./here";

const NOW = 1_800_000_000_000;
const place = {
  center: create(geo.PlaceSchema, { center: { lat: 35, lng: 139 } }).center,
  radiusMeters: 0,
};
const pin = (
  userId: string,
  fields: { lat?: number; age?: number; mode?: geo.GhostMode; paused?: boolean } = {},
) =>
  create(geo.FriendLocationSchema, {
    userId,
    position: { lat: fields.lat ?? 35, lng: 139 },
    precision: fields.mode ?? geo.GhostMode.PRECISE,
    sharingPaused: fields.paused ?? false,
    recordedAt: fromDate(new Date(NOW - (fields.age ?? 0))),
  });

it("names who is at the place now, by precise and fresh pins only", () => {
  const pins = [
    pin("here"),
    pin("away", { lat: 35.01 }),
    pin("blurred", { mode: geo.GhostMode.BLURRED }),
    pin("paused", { paused: true }),
    pin("stale", { age: 16 * 60_000 }),
  ];
  expect(friendsAt(place, pins, NOW)).toEqual(["here"]);
  expect(friendsAt({ ...place, radiusMeters: 2_000 }, pins, NOW)).toEqual(["here", "away"]);
  expect(friendsAt({ center: undefined, radiusMeters: 0 }, pins, NOW)).toEqual([]);
});
