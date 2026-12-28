import { QueryClient } from "@tanstack/query-core";
import { common, create, feed, fromDate, geo } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { distanceMeters, zonedDate } from "../format";
import { shiftDay, type TrackPoint } from "../history";
import { mapKeys } from "../map/keys";
import { applyFeedEvent, DAY_PAGES, dayQuery, drop, type HappeningDay } from "./listing";
import {
  markIndex,
  nextMark,
  ownReplay,
  playedFor,
  playsFrom,
  popsBetween,
  type ReplayInput,
  replayAt,
  replayOf,
  replaySpan,
} from "./replay";

const ZONE = "Asia/Tokyo";
const DAY = "2026-05-01";
const at = (clock: string) => new Date(`${DAY}T${clock}:00+09:00`).getTime();
const NOW = at("23:00") + 3 * 24 * 3_600_000;
const span = replaySpan(DAY, ZONE, NOW) as NonNullable<ReturnType<typeof replaySpan>>;

const HOME = { lat: 35.66, lng: 139.7 };
const north = (km: number) => ({ lat: HOME.lat + km / 111.2, lng: HOME.lng });

const entry = (id: string, userId: string, clock: string, more: object = {}) => ({
  id,
  kind: "note.posted",
  actor: { id: userId, displayName: userId },
  occurredAt: fromDate(new Date(at(clock))),
  where: { id: `w-${id}`, source: common.WhereSource.OWN_POSITION, point: HOME },
  ...more,
});
const listed = (activity: object, along: object[] = []) =>
  create(feed.HappeningSchema, { activity, along } as object);

const trip = (id: string, userId: string, from: string, to: string, along: object[] = []) =>
  listed(
    entry(id, userId, to, {
      kind: "geo.trip",
      where: {
        id: `w-${id}`,
        point: HOME,
        route: {
          points: [north(0), north(1), north(4)],
          startedAt: fromDate(new Date(at(from))),
          endedAt: fromDate(new Date(at(to))),
        },
      },
    }),
    along,
  );

const day = (listing: feed.Happening[], more: Partial<ReplayInput> = {}) =>
  replayOf({
    span,
    now: NOW,
    listing,
    standing: { viewerId: "me", streams: [], reels: [] },
    friendIds: new Set(["aoi", "ren"]),
    own: null,
    ...more,
  });
const names = (things: readonly { id: string }[]) =>
  things.map(({ id }) => id.replace("activity:", ""));
const point = (clock: string, where: { lat: number; lng: number }): TrackPoint => ({
  ...where,
  at: at(clock),
  activity: geo.Activity.UNSPECIFIED,
});

describe("the day", () => {
  it("runs from midnight to midnight on the account's calendar, today until now", () => {
    expect(span).toEqual({ from: at("00:00"), to: at("00:00") + 24 * 3_600_000 });
    expect(replaySpan(DAY, ZONE, at("12:00"))?.to).toBe(at("12:00"));
    expect(replaySpan("2026-05-09", ZONE, NOW)).toBeNull();
    expect(replaySpan("nonsense", ZONE, NOW)).toBeNull();
  });

  it.each([
    // Zone, its midnight, how long the day before it was: Japan, behind UTC, half an hour off, and
    // the days the clocks change.
    ["Asia/Tokyo", "2026-12-25T15:00:00Z", 24],
    ["America/Los_Angeles", "2026-12-26T08:00:00Z", 24],
    ["Asia/Kolkata", "2026-12-25T18:30:00Z", 24],
    ["Pacific/Kiritimati", "2026-12-25T10:00:00Z", 24],
    ["America/New_York", "2026-03-09T04:00:00Z", 23],
    ["America/New_York", "2026-11-02T05:00:00Z", 25],
  ])("changes at midnight in %s (%s)", (zone, midnight, hours) => {
    const turn = Date.parse(midnight);
    const spanAt = (now: number) => replaySpan(zonedDate(now, zone), zone, now);
    // A second before, all of the day that ends; a second after, a day that has just begun.
    expect(spanAt(turn - 1_000)).toEqual({ from: turn - hours * 3_600_000, to: turn - 1_000 });
    expect(spanAt(turn + 1_000)).toEqual({ from: turn, to: turn + 1_000 });
    const before = shiftDay(zonedDate(turn + 1_000, zone), -1);
    expect(replaySpan(before, zone, turn + 1_000)).toEqual({
      from: turn - hours * 3_600_000,
      to: turn,
    });
  });
});

describe("the viewer's own day by itself", () => {
  it("is their way as one, and stands still where they came to a place", () => {
    const user = { id: "me" } as common.UserSummary;
    const track = [point("09:00", { lat: 1, lng: 1 }), point("15:00", { lat: 2, lng: 2 })];
    const day = ownReplay({ span, user, track, arrivals: [at("12:00"), at("00:00") - 1] });
    expect(day.routes.map((route) => route.track)).toEqual([track]);
    expect(day.marks).toEqual([span.from, at("09:00"), at("12:00"), at("15:00"), span.to]);
    expect(ownReplay({ span, user, track: track.slice(1), arrivals: [] }).routes).toEqual([]);
  });
});

describe("what stands on the map", () => {
  const listing = [
    listed(entry("late", "ren", "18:00")),
    listed(entry("early", "aoi", "09:00")),
    listed(entry("mine", "me", "12:00")),
  ];

  it("is what had happened by then, where it happened", () => {
    const replay = day(listing);
    expect(replayAt(replay, at("08:59")).shown).toEqual([]);
    expect(names(replayAt(replay, at("09:00")).shown)).toEqual(["early"]);
    expect(names(replayAt(replay, at("20:00")).shown)).toEqual(["late", "mine", "early"]);
    expect(replayAt(replay, at("20:00")).shown[0]?.at).toEqual(HOME);
    expect(replayAt(replay, at("20:00")).travellers).toEqual([]);
  });

  it("is only that day's, and only of the viewer and their friends", () => {
    const other = listed(entry("stranger", "mei", "10:00"));
    // Every listing is given what is pushed from anywhere.
    const pushed = listed(
      entry("today", "aoi", "10:00", { occurredAt: fromDate(new Date(NOW - 60_000)) }),
    );
    expect(names(day([other, pushed, ...listing]).things)).toEqual(["early", "mine", "late"]);
  });

  it("loses what is taken back, though as much is on it as before", () => {
    const before = replayAt(day(listing), at("10:00"));
    const instead = listed(entry("other", "ren", "08:00"));
    const after = day([...drop(listing, "w-early"), instead]);
    expect(names(replayAt(after, at("10:00"), before).shown)).toEqual(["other"]);
  });

  it("keeps the same list while nothing new happened", () => {
    const replay = day(listing);
    const before = replayAt(replay, at("10:00"));
    expect(replayAt(replay, at("11:00"), before).shown).toBe(before.shown);
    expect(replayAt(replay, at("12:00"), before).shown).not.toBe(before.shown);
  });

  it("has a stream where it began, over or not, and no story after its day", () => {
    const live = listed(entry("live", "aoi", "10:00", { kind: "live.started", kindLabel: "配信" }));
    const story = listed(entry("story", "aoi", "11:00", { kind: "story.posted" }));
    expect(day([live, story]).things).toMatchObject([
      { id: "activity:live", kind: "other", called: "配信", at: HOME },
    ]);
    expect(names(day([story], { now: at("23:00") }).things)).toEqual(["story"]);
  });
});

describe("somebody on their way", () => {
  it("has a pin from the start to the end of the route the server gave, and at no other time", () => {
    const replay = day([trip("t", "aoi", "10:00", "11:00")]);
    const lats = ["09:59", "10:00", "10:15", "11:00", "11:01"].map((clock) =>
      replayAt(replay, at(clock)).travellers.map(({ user, lat }) => [
        user.id,
        Math.round(distanceMeters(HOME, { lat, lng: HOME.lng }) / 100) / 10,
      ]),
    );
    expect(lats).toEqual([[], [["aoi", 0]], [["aoi", 1]], [["aoi", 4]], []]);
  });

  it("is where they posted something at the time they did", () => {
    const photo = entry("photo", "aoi", "10:10", { where: { id: "w-photo", point: north(3) } });
    // Where they had been already, and off the way: neither says how far they were.
    const back = entry("back", "aoi", "10:20", { where: { id: "w-back", point: north(0.5) } });
    const off = entry("off", "aoi", "10:05", {
      where: { id: "w-off", point: { lat: HOME.lat, lng: HOME.lng + 0.05 } },
    });
    const replay = day([
      trip("t", "aoi", "10:00", "11:00", [photo]),
      listed(back),
      listed(off),
      listed(photo),
    ]);
    const kmAt = (clock: string) =>
      distanceMeters(HOME, replayAt(replay, at(clock)).travellers[0] ?? HOME) / 1000;
    expect(kmAt("10:10")).toBeCloseTo(3, 1);
    expect(kmAt("10:05")).toBeCloseTo(1.5, 1);
    expect(kmAt("10:35")).toBeCloseTo(3.5, 1);
  });

  it("is left out with a route that says not when it was, and leaves with the recap", () => {
    const listing = [trip("t", "aoi", "10:00", "11:00")];
    expect(day(drop(listing, "w-t") as feed.Happening[]).routes).toEqual([]);
    const timeless = trip("t", "aoi", "10:00", "11:00");
    if (timeless.activity?.where?.route) timeless.activity.where.route.startedAt = undefined;
    expect(day([timeless]).routes).toEqual([]);
  });

  it("is one pin a person, on the way begun later", () => {
    const replay = day([trip("a", "aoi", "10:00", "12:00"), trip("b", "aoi", "11:00", "11:30")]);
    expect(replayAt(replay, at("11:10")).travellers.map(({ route }) => route.id)).toEqual(["b"]);
  });

  it("follows the viewer's own points, and not across a gap that led somewhere else", () => {
    const user = { id: "me" } as common.UserSummary;
    const track = [
      point("08:00", north(0)),
      // Silent for an hour, at the same spot: they were there.
      point("09:00", north(0.05)),
      point("09:05", north(1)),
      // Silent, and somewhere else after it.
      point("10:00", north(8)),
      point("10:05", north(9)),
      point("15:00", north(20)),
    ];
    const replay = day([trip("mine", "me", "09:00", "10:05")], { own: { user, track } });
    const seen = (clock: string) => replayAt(replay, at(clock)).travellers.length;
    expect(["08:30", "09:03", "09:30", "10:02", "12:00", "15:00"].map(seen)).toEqual([
      1, 1, 0, 1, 0, 0,
    ]);
    // Without their history the recap of the trip is what there is.
    expect(day([trip("mine", "me", "09:00", "10:05")]).routes).toHaveLength(1);
  });
});

describe("a play", () => {
  const replay = day([listed(entry("a", "aoi", "09:00")), trip("t", "ren", "10:00", "11:00")]);

  it("takes a minute for a day, faster and slower as asked, and ends with it", () => {
    expect(playedFor(replay, span.from, 30_000, 1)).toBe(at("12:00"));
    expect(playedFor(replay, span.from, 30_000, 0.5)).toBe(at("06:00"));
    expect(playedFor(replay, span.from, 30_000, 2)).toBe(span.to);
    expect(playedFor(replay, span.from, 90_000, 1)).toBe(span.to);
  });

  it("begins shortly before the first thing, and again from there at the end", () => {
    expect(playsFrom(replay, span.from)).toBe(at("08:45"));
    expect(playsFrom(replay, span.to)).toBe(at("08:45"));
    expect(playsFrom(replay, at("10:30"))).toBe(at("10:30"));
    expect(playsFrom(day([]), span.from)).toBe(span.from);
  });

  it("goes from moment to moment without motion", () => {
    expect(replay.marks).toEqual([span.from, at("09:00"), at("10:00"), at("11:00"), span.to]);
    expect(nextMark(replay, at("09:30"))).toBe(at("10:00"));
    expect(nextMark(replay, span.to)).toBe(span.to);
    expect([span.from, at("09:30"), at("11:00"), span.to].map((t) => markIndex(replay, t))).toEqual(
      [0, 1, 3, 4],
    );
  });

  it("pops what it passes", () => {
    expect(names(popsBetween(replay, at("08:00"), at("09:00")))).toEqual(["a"]);
    expect(popsBetween(replay, at("09:00"), at("10:59"))).toEqual([]);
  });

  it("has all of the day in view", () => {
    expect(replay.points).toHaveLength(2 + 3);
  });
});

describe("the day's listing", () => {
  const read = (pages: number) => {
    const asked: unknown[] = [];
    const client = () =>
      ({
        listHappenings: async (request: { page: { cursor: string } }) => {
          asked.push(request);
          const page = asked.length;
          return create(feed.ListHappeningsResponseSchema, {
            happenings: [listed(entry(`p${page}`, "aoi", `1${9 - page}:00`))],
            page: { hasMore: page < pages, nextCursor: page < pages ? `c${page}` : "" },
          } as object);
        },
      }) as never;
    const queryClient = new QueryClient();
    const query = dayQuery(client, { date: DAY, zone: ZONE, ...span });
    return { asked, queryClient, query };
  };
  const held = (queryClient: QueryClient) =>
    queryClient
      .getQueryData<HappeningDay>(mapKeys.happeningDay(DAY, ZONE))
      ?.happenings.map(({ activity }) => activity?.id);

  it("is read to its bound, and says from when on it is whole", async () => {
    const whole = read(2);
    expect(await whole.queryClient.fetchQuery(whole.query)).toMatchObject({ since: undefined });
    expect(whole.asked).toHaveLength(2);
    const busy = read(50);
    const { since } = await busy.queryClient.fetchQuery(busy.query);
    expect(busy.asked).toHaveLength(DAY_PAGES);
    expect(since).toBe(at("14:00"));
  });

  it("changes with every event the map's other listings change with", async () => {
    const { queryClient, query } = read(3);
    await queryClient.fetchQuery(query);
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneWhereId", value: "w-p2" },
      goneReadNumber: 0n,
    });
    expect(held(queryClient)).toEqual(["p1", "p3"]);
    applyFeedEvent(queryClient, "ja", {
      event: {
        case: "happened",
        value: create(feed.HappenedSchema, { ja: listed(entry("new", "ren", "20:00")) }),
      },
      goneReadNumber: 0n,
    });
    expect(held(queryClient)).toEqual(["new", "p1", "p3"]);
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneUserId", value: "aoi" },
      goneReadNumber: 0n,
    });
    expect(held(queryClient)).toEqual(["new"]);
    expect(queryClient.getQueryState(query.queryKey)?.isInvalidated).toBe(true);
  });
});
