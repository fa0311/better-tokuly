import { common } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  ECHO_REACH_METERS,
  ECHOES_A_DAY,
  echoAgo,
  echoArea,
  echoCell,
  echoedEnough,
  echoesAt,
  echoSpans,
  withEchoed,
} from "./model";
import { DAY_MS, HERE, NOW, north, posted, ZONE } from "./samples";

const day = (date: string, clock = "12:00") => Date.parse(`${date}T${clock}:00+09:00`);
const names = (listing: Parameters<typeof echoesAt>[0]["listing"], more = {}) =>
  echoesAt({
    listing,
    viewerId: "me",
    friendIds: new Set(["aoi"]),
    at: HERE,
    now: NOW,
    zone: ZONE,
    memory: {},
    ...more,
  }).map(({ thing }) => thing.id.replace("activity:", ""));

describe("the past that is asked for", () => {
  it("begins where the live map ends, and no span is longer than the server lists", () => {
    const spans = echoSpans(NOW, ZONE);
    expect(spans.map(({ name }) => name)).toEqual(["month", "3", "6", "12"]);
    expect(spans[0]?.to).toBe(NOW - 2 * DAY_MS);
    for (const { from, to } of spans) {
      expect(to - from).toBeGreaterThan(0);
      expect(to - from).toBeLessThanOrEqual(31 * DAY_MS);
    }
    const year = spans.at(-1);
    expect(year?.from).toBe(day("2025-12-24", "00:00"));
    expect(year?.to).toBe(day("2025-12-29", "00:00"));
  });

  it("is of the whole cell somebody is in and what is in reach of it, wherever in it they are", () => {
    for (const at of [HERE, { lat: 0.001, lng: 179.9999 }, { lat: -70, lng: -179.9999 }]) {
      const cell = echoCell(at);
      const area = echoArea(cell);
      const reach = ECHO_REACH_METERS / 111_320;
      expect(area.south).toBeLessThanOrEqual(at.lat - reach);
      expect(area.north).toBeGreaterThanOrEqual(at.lat + reach);
      const across = (area.east - area.west + 360) % 360;
      expect((at.lng - area.west + 360) % 360).toBeLessThan(across);
      // A few hundred metres, never the way around the world.
      expect((area.north - area.south) * 111_320).toBeLessThan(800);
      expect(across * 111_320 * Math.cos((at.lat * Math.PI) / 180)).toBeLessThan(800);
    }
  });
});

describe("how long ago", () => {
  it.each([
    ["2025-12-26", { unit: "years", count: 1, sameDay: true, again: true }],
    ["2025-12-25", { unit: "years", count: 1, sameDay: false, again: true }],
    ["2026-09-26", { unit: "months", count: 3, sameDay: true, again: true }],
    ["2026-11-28", { unit: "months", count: 1, sameDay: false, again: true }],
    ["2026-12-20", { unit: "days", count: 6, sameDay: false, again: false }],
    ["2026-12-08", { unit: "weeks", count: 2, sameDay: false, again: false }],
  ])("%s", (date, ago) => {
    expect(echoAgo(day(date), NOW, ZONE)).toEqual(ago);
    // The account's day, not the device's or the server's.
    expect(echoAgo(day(date, "00:05"), NOW, ZONE)).toEqual(ago);
  });
});

describe("what echoes", () => {
  it("is a friend's once it left the live map, and one's own only when its day comes again", () => {
    const listing = [
      posted("theirs", NOW - 5 * DAY_MS),
      posted("on the map", NOW - DAY_MS),
      posted("own", NOW - 5 * DAY_MS, { by: "me" }),
      posted("own a year ago", day("2025-12-26"), { by: "me" }),
      posted("a stranger's", NOW - 5 * DAY_MS, { by: "mei" }),
    ];
    expect(names(listing)).toEqual(["own a year ago", "theirs"]);
  });

  it("is a post near the viewer: nothing Tokuly recorded by itself, and nothing that is over", () => {
    const old = NOW - 5 * DAY_MS;
    expect(
      names([
        posted("near", old, { point: north(ECHO_REACH_METERS - 5) }),
        posted("far", old, { point: north(ECHO_REACH_METERS + 5) }),
        posted("a trip", old, { kind: "geo.trip", subject: null }),
        posted("a check-in", old, {
          kind: "geo.visit",
          subject: { type: common.SubjectType.PLACE, id: "p" },
        }),
        posted("a story of its day", old, {
          kind: "story.posted",
          subject: { type: common.SubjectType.STORY, id: "s" },
        }),
      ]),
    ).toEqual(["near"]);
  });

  it("is first what was posted this very day, then the nearest", () => {
    expect(
      names([
        posted("near", NOW - 5 * DAY_MS),
        posted("nearer day", day("2025-12-25")),
        posted("farther", NOW - 6 * DAY_MS, { point: north(50) }),
        posted("three months", day("2026-09-26")),
        posted("year", day("2025-12-26"), { point: north(50) }),
      ]),
    ).toEqual(["year", "three months", "nearer day", "near", "farther"]);
  });

  it("rests for a week after it was shown, and comes a handful of times a day", () => {
    const listing = [posted("a", NOW - 5 * DAY_MS)];
    const memory = withEchoed({}, "activity:a", NOW);
    expect(names(listing, { memory })).toEqual([]);
    expect(names(listing, { memory, now: NOW + 6 * DAY_MS })).toEqual([]);
    expect(names(listing, { memory, now: NOW + 7 * DAY_MS })).toEqual(["a"]);
    expect(withEchoed(memory, "activity:b", NOW + 7 * DAY_MS)).toEqual({
      "activity:b": NOW + 7 * DAY_MS,
    });

    let full = {};
    for (let index = 0; index < ECHOES_A_DAY; index++) {
      expect(echoedEnough(full, NOW, ZONE)).toBe(false);
      full = withEchoed(full, `activity:${index}`, NOW);
    }
    expect(echoedEnough(full, NOW, ZONE)).toBe(true);
    expect(echoedEnough(full, NOW + DAY_MS, ZONE)).toBe(false);
  });
});
