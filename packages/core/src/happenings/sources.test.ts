import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import {
  chat,
  community,
  create,
  feed,
  live,
  moments,
  notes,
  plans,
  social,
  spaces,
  wallet,
} from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  activityEntries,
  activityHappenings,
  bumpFlight,
  callHappenings,
  eventHappenings,
  giftFlight,
  liveHappenings,
  mapStoryHappenings,
  merged,
  momentHappenings,
  planHappenings,
  roomHappenings,
  storyHappenings,
} from "./sources";

const at = timestampFromMs(1_000);
const aoi = { id: "aoi" };
const entry = (kind: string, more: Partial<feed.Activity> = {}) =>
  create(feed.ActivitySchema, {
    id: kind,
    kind,
    actor: aoi,
    occurredAt: at,
    path: "/x",
    ...more,
  } as object);

describe("activity", () => {
  it("is at the pin, or at the place the server gave, burst entries included", () => {
    const cards = [
      create(feed.ActivityCardSchema, {
        activity: entry("note.posted"),
        more: [entry("short.published", { where: { point: { lat: 1, lng: 2 } } as never })],
      }),
    ];
    expect(activityHappenings(activityEntries(cards))).toMatchObject([
      { id: "activity:note.posted", kind: "post", at: "pin", startedAt: 1_000 },
      { kind: "post", at: { lat: 1, lng: 2 } },
    ]);
  });

  it("leaves out what is no news, and what another source draws", () => {
    const kinds = ["social.friend_added", "live.started", "story.posted", "unknown.kind"];
    expect(activityHappenings(kinds.map((kind) => entry(kind)))).toEqual([]);
  });

  it("says a note's own words, unless they are behind a content warning", () => {
    const note = (content_warning: boolean) =>
      entry("note.posted", {
        summary: "posted a note",
        dataJson: JSON.stringify({ text: "カフェなう", content_warning }),
      });
    expect(
      activityHappenings([note(false), note(true), entry("note.posted")]).map((t) => t.title),
    ).toEqual(["カフェなう", "posted a note", ""]);
  });

  it("has no page of its own when its path is the map itself", () => {
    const visit = entry("geo.visit", {
      path: "/map",
      where: { point: { lat: 1, lng: 2 } } as never,
    });
    const reels = [create(feed.MapStoryReelSchema, { user: aoi, items: [{ activity: visit }] })];
    expect(mapStoryHappenings(reels)).toMatchObject([{ kind: "other", path: "" }]);
  });

  it("told by the map stories too, counts once", () => {
    const located = entry("note.posted", { where: { point: { lat: 1, lng: 2 } } as never });
    const reels = [create(feed.MapStoryReelSchema, { user: aoi, items: [{ activity: located }] })];
    expect(merged(mapStoryHappenings(reels), activityHappenings([located]))).toHaveLength(1);
  });
});

it("a stream is drawn at the friend whose activity names it, while on air", () => {
  const stream = (id: string, status = live.StreamStatus.LIVE) =>
    create(live.StreamSummarySchema, { id, status, startedAt: at, title: id });
  const started = entry("live.started", { subject: { id: "s1" } as never, path: "/live/s1" });
  expect(liveHappenings([stream("s1"), stream("s2")], [started])).toMatchObject([
    { id: "live:s1", user: aoi, path: "/live/s1" },
  ]);
  expect(liveHappenings([stream("s1", live.StreamStatus.ENDED)], [started])).toEqual([]);
});

it("a story is on the layer until watched; the viewer's own never", () => {
  const reel = (id: string, viewed: boolean[]) =>
    create(notes.StoryReelSchema, {
      user: { id },
      stories: viewed.map((seen, index) => ({ id: `${id}${index}`, viewed: seen, createdAt: at })),
    });
  const told = storyHappenings([reel("ren", [false]), reel("aoi", [true, false])], "ren");
  expect(told.happenings.map(({ id }) => id)).toEqual(["story:aoi1"]);
  expect(told.watched).toEqual(["story:aoi0"]);
});

it("a moment without a place is not on the map, a locked one shows no picture", () => {
  const moment = (id: string, more: object) =>
    create(moments.MomentSchema, { id, author: aoi, back: { url: "/p.jpg" }, ...more });
  const where = { point: { lat: 1, lng: 2 } } as never;
  expect(
    momentHappenings([
      moment("a", { where }),
      moment("b", {}),
      moment("c", { where, locked: true }),
      moment("d", { where, mine: true }),
    ]).map(({ id, picture }) => [id, picture]),
  ).toEqual([
    ["moment:a", "/p.jpg"],
    ["moment:c", undefined],
  ]);
});

describe("together", () => {
  const { JOINED, RINGING } = chat.CallParticipantState;
  const call = (mine: chat.CallParticipantState) =>
    create(chat.CallSchema, {
      id: "c",
      conversationId: "v",
      participants: [
        { user: { id: "ren" }, state: mine },
        { user: aoi, state: JOINED, joinedAt: at },
        { user: { id: "mei" }, state: RINGING },
      ],
    });
  it("is who joined the call the viewer joined", () => {
    expect(callHappenings(call(JOINED), "ren").map(({ user }) => user?.id)).toEqual(["aoi"]);
    expect(callHappenings(call(RINGING), "ren")).toEqual([]);
    expect(callHappenings(undefined, "ren")).toEqual([]);
  });

  it("is who is in the room the viewer is in, and in no other", () => {
    const friends = [
      create(spaces.FriendInRoomSchema, { user: aoi, spaceId: "s", since: at }),
      create(spaces.FriendInRoomSchema, { user: { id: "mei" }, spaceId: "other" }),
    ];
    expect(roomHappenings(friends, { kind: "space", id: "s" })).toMatchObject([
      { user: aoi, room: "space:s", path: "/spaces/s" },
    ]);
    expect(roomHappenings(friends, null)).toEqual([]);
  });
});

describe("plans and events", () => {
  const place = { name: "駅前", location: { lat: 35, lng: 139 } };
  const plan = (more: object) =>
    create(plans.PlanSchema, { id: "p", title: "花火", place, ...more } as object);

  it("stand at their place for their time, a day as a day of its own zone", () => {
    const timed = plan({ time: { start: { case: "startAt", value: at } } });
    const day = plan({
      time: { start: { case: "startDate", value: "2026-12-24" }, timeZone: "Asia/Tokyo" },
    });
    expect(planHappenings([timed, day], "UTC")).toMatchObject([
      { id: "plan:p", at: { lat: 35, lng: 139 }, startedAt: 1_000, endedAt: 10_801_000 },
      {
        startedAt: Date.UTC(2026, 11, 23, 15),
        endedAt: Date.UTC(2026, 11, 24, 15),
        allDay: true,
      },
    ]);
    expect(planHappenings([timed], "UTC")[0]?.user).toBeUndefined();
  });

  it("are left out without a point, without a time, when over or called off", () => {
    const time = { start: { case: "startAt", value: at } };
    expect(
      planHappenings(
        [
          plan({}),
          plan({ time, place: { name: "どこか" } }),
          plan({ time, over: true }),
          plan({ time, status: plans.PlanStatus.CANCELLED }),
        ],
        "UTC",
      ),
    ).toEqual([]);
    const event = (more: object) =>
      create(community.CalendarEventSchema, {
        id: "e",
        startsAt: at,
        path: "/e",
        place,
        ...more,
      } as object);
    expect(
      eventHappenings([event({}), event({ cancelled: true }), event({ place: undefined })]),
    ).toMatchObject([{ id: "event:e", kind: "plan", path: "/e" }]);
  });
});

describe("flights", () => {
  const entry = (more: object) =>
    create(wallet.LedgerEntrySchema, {
      id: "1",
      kind: wallet.EntryKind.TRANSFER,
      reason: "live.gift",
      counterpart: aoi,
      createdAt: at,
      ...more,
    } as object);

  it("carry a gift from who gave it", () => {
    expect(giftFlight(entry({ coinsDelta: -5n }), "ren", 0)).toMatchObject({
      from: "ren",
      to: "aoi",
      by: ["ren"],
    });
    expect(giftFlight(entry({ earningsDelta: 4n }), "ren", 0)).toMatchObject({
      from: "aoi",
      to: "ren",
      by: ["aoi"],
    });
  });

  it("are none for a hidden side, a refund or a purchase", () => {
    for (const more of [
      { counterpart: undefined, counterpartHidden: true },
      { refunded: true },
      { kind: wallet.EntryKind.REFUND },
      { reason: "stamp.pack" },
    ])
      expect(giftFlight(entry(more), "ren", 0)).toBeNull();
  });

  it("join the two who bumped, both of whom did it", () => {
    const bump = create(social.BumpSchema, {
      id: "b",
      participants: [aoi, { id: "mei" }],
      createdAt: at,
    });
    expect(bumpFlight(bump, 0)).toMatchObject({ from: "aoi", to: "mei", by: ["aoi", "mei"] });
  });
});
