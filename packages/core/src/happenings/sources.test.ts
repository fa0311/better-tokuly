import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import {
  chat,
  common,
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
import { friendsInRooms } from "../spaces/together";
import {
  bumpFlight,
  callHappenings,
  giftFlight,
  listedHappenings,
  merged,
  momentHappening,
  musicHappenings,
  openRooms,
  planHappenings,
  roomHappenings,
  type Standing,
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

const where = (more: object = {}) =>
  ({
    id: "w",
    source: common.WhereSource.OWN_POSITION,
    point: { lat: 1, lng: 2 },
    ...more,
  }) as never;
const listed = (kind: string, more: Partial<feed.Activity> = {}) =>
  create(feed.HappeningSchema, { activity: entry(kind, { where: where(), ...more }) });
const things = (listing: feed.Happening[], more: Partial<Standing> = {}) =>
  listedHappenings(listing, { viewerId: "ren", streams: [], reels: [], ...more });

describe("what the server lists", () => {
  it("is drawn where the server says, as a post or as news, never without a place", () => {
    const kinds = [
      "note.posted",
      "note.replied",
      "ask.answered",
      "video.published",
      "moment.posted",
      "vlog.posted",
      "geo.visit",
    ];
    const listing = [
      ...kinds.map((kind) => listed(kind)),
      listed("short.published", { where: undefined }),
    ];
    expect(things(listing).map(({ id, kind, at }) => [id, kind, at])).toEqual([
      ["activity:note.posted", "post", { lat: 1, lng: 2 }],
      ["activity:note.replied", "post", { lat: 1, lng: 2 }],
      ["activity:ask.answered", "post", { lat: 1, lng: 2 }],
      ["activity:video.published", "post", { lat: 1, lng: 2 }],
      ["activity:moment.posted", "post", { lat: 1, lng: 2 }],
      ["activity:vlog.posted", "post", { lat: 1, lng: 2 }],
      ["activity:geo.visit", "other", { lat: 1, lng: 2 }],
    ]);
  });

  it("names what has no kind of its own as the server does", () => {
    const listing = [
      listed("geo.checkin", { kindLabel: "チェックイン" }),
      listed("note.posted", { kindLabel: "ノート" }),
    ];
    expect(things(listing).map(({ called }) => called)).toEqual(["チェックイン", undefined]);
  });

  it("tells a place it is about from where its person was", () => {
    const tagged = listed("note.posted", {
      where: where({ id: "p", source: common.WhereSource.NAMED_PLACE }),
    });
    expect(things([listed("note.posted"), tagged]).map((thing) => thing.where)).toEqual([
      { id: "w", is: "person" },
      { id: "p", is: "place" },
    ]);
  });

  it("puts a trip's recap where it led", () => {
    const route = {
      points: [
        { lat: 1, lng: 2 },
        { lat: 3, lng: 4 },
      ],
    };
    const recap = listed("geo.trip", { where: where({ route }) });
    expect(things([recap])).toMatchObject([{ kind: "other", at: { lat: 3, lng: 4 } }]);
  });

  it("has what somebody did with a plan as news of theirs at its place, with its page", () => {
    const plan = (kind: string) =>
      listed(kind, {
        path: "/plans/p",
        kindLabel: kind,
        subject: { type: common.SubjectType.PLAN, id: "p" } as never,
      });
    const kinds = ["plans.created", "plans.attended", "community.event_attended"];
    expect(things(kinds.map(plan))).toMatchObject(
      kinds.map((called, at) => ({
        kind: "other",
        called,
        user: aoi,
        at: { lat: 1, lng: 2 },
        path: "/plans/p",
        subjectId: "p",
        emoji: ["📅", "📅", "🎪"][at],
      })),
    );
  });

  it("says a note's own words, unless they are behind a content warning", () => {
    const note = (content_warning: boolean) =>
      listed("note.posted", {
        summary: "posted a note",
        dataJson: JSON.stringify({ text: "カフェなう", content_warning }),
      });
    expect(things([note(false), note(true), listed("note.posted")]).map((t) => t.title)).toEqual([
      "カフェなう",
      "posted a note",
      "",
    ]);
  });

  it("has no page of its own when its path is the map itself", () => {
    expect(things([listed("geo.visit", { path: "/map" })])).toMatchObject([{ path: "" }]);
  });

  it("knows a drop as this viewer has it, until it ends", () => {
    const ends = "2027-01-26T00:00:00Z";
    const drop = (kind: string, withUsers: object[] = []) =>
      listed(kind, {
        id: "d",
        path: "/map?drop=d",
        subject: { type: common.SubjectType.DROP, id: "d" },
        dataJson: JSON.stringify({ ends_at: ends }),
        withUsers,
      } as never);
    const sealed = things([drop("drop.sealed")])[0];
    expect(sealed).toMatchObject({
      id: "activity:d",
      kind: "drop",
      endedAt: Date.parse(ends),
      drop: { id: "d", state: "sealed", foundBy: [] },
    });
    // Nothing of what is in it, not even that there is something.
    expect(sealed).toMatchObject({ title: "", picture: undefined });
    expect(things([drop("drop.opened")])[0]).toMatchObject({
      id: "activity:d",
      drop: { state: "opened" },
    });
    // That two found it is news again, and names the other one.
    const found = things([drop("drop.found", [{ id: "ren" }, { id: "mei" }])])[0];
    expect(found?.id).toBe("activity:d:found");
    expect(found?.drop?.foundBy.map(({ id }) => id)).toEqual(["mei"]);
  });

  it("read twice, counts once", () => {
    const note = things([listed("note.posted")]);
    expect(merged(note, note)).toHaveLength(1);
  });
});

describe("a stream", () => {
  const stream = (status: live.StreamStatus) =>
    create(live.StreamSummarySchema, { id: "s1", status, startedAt: at, title: "on air" });
  const started = (actor: object = aoi) =>
    listed("live.started", { actor: actor as never, subject: { id: "s1" } as never });

  it("is at its person's pin while on air, and gone from a friend's map once over", () => {
    const { LIVE, ENDED } = live.StreamStatus;
    expect(things([started()], { streams: [stream(LIVE)] })).toMatchObject([
      { kind: "live", at: "pin", title: "on air", where: { id: "w" } },
    ]);
    expect(things([started()], { streams: [stream(ENDED)] })).toEqual([]);
    expect(things([started()])).toEqual([]);
  });

  it("of the viewer stands where it began, so that it can be taken off", () => {
    expect(things([started({ id: "ren" })])).toMatchObject([
      { kind: "other", at: { lat: 1, lng: 2 } },
    ]);
  });
});

it("a watch party is at its host's pin, in the server's words for it, for as long as it is listed", () => {
  const party = {
    kindLabel: "ウォッチパーティー",
    path: "/party/abc",
    summary: "「夏祭り」を一緒に見よう！",
    imageUrl: "/p.webp",
  };
  for (const actor of [aoi, { id: "ren" }])
    expect(things([listed("party.started", { ...party, actor: actor as never })])).toMatchObject([
      {
        kind: "room",
        at: "pin",
        where: { id: "w" },
        called: "ウォッチパーティー",
        emoji: "🍿",
        path: "/party/abc",
        title: "「夏祭り」を一緒に見よう！",
        picture: "/p.webp",
      },
    ]);
});

it("a story is news until watched, then a post, and gone after its day; the viewer's own is a post", () => {
  const posted = (id: string, actor: object = aoi) =>
    listed("story.posted", { id, actor: actor as never, subject: { id } as never });
  const reel = create(notes.StoryReelSchema, {
    user: aoi,
    stories: [
      { id: "new", viewed: false, title: "sea" },
      { id: "seen", viewed: true },
    ],
  });
  const listing = [posted("new"), posted("seen"), posted("mine", { id: "ren" })];
  expect(things(listing, { reels: [reel] })).toMatchObject([
    { kind: "story", subjectId: "new", title: "sea", endedAt: 1_000 + 86_400_000 },
    { kind: "post", subjectId: "seen" },
    { kind: "post", subjectId: "mine" },
  ]);
});

it("a moment without a place is not on the map, a locked one shows no picture, the viewer's own is there", () => {
  const moment = (id: string, more: object) =>
    create(moments.MomentSchema, { id, author: aoi, back: { url: "/p.jpg" }, ...more });
  expect(momentHappening(moment("a", { where: where() }))?.picture).toBe("/p.jpg");
  expect(momentHappening(moment("b", {}))).toBeNull();
  expect(momentHappening(moment("c", { where: where(), locked: true }))?.picture).toBeUndefined();
  expect(momentHappening(moment("d", { where: where(), mine: true }))?.picture).toBe("/p.jpg");
});

it("a moment read by itself and its entry in the server's list are one thing", () => {
  const subject = { type: common.SubjectType.MOMENT, id: "m" } as never;
  const [entry] = things([listed("moment.posted", { id: "m", subject, path: "/moments/m" })]);
  const alone = momentHappening(
    create(moments.MomentSchema, { id: "m", author: aoi, where: where(), postedAt: at }),
  );
  expect(alone).toEqual(entry);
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

  it("is who is in the room the viewer is in, and apart from them who is in another", () => {
    const { ROOM, HANGOUT, STUDY } = spaces.TogetherKind;
    const inside = (kind: spaces.TogetherKind, id: string, path: string, ...people: object[]) =>
      create(spaces.TogetherPlaceSchema, { kind, id, path, people });
    const friends = friendsInRooms([
      inside(ROOM, "s", "/spaces/s", { user: aoi, friend: true, since: at }),
      inside(
        HANGOUT,
        "h",
        "/spaces/hangouts/h",
        { user: { id: "mei" }, friend: true, since: at },
        { user: { id: "somebody" }, since: at },
      ),
      inside(STUDY, "r", "/school/rooms/r", { user: aoi, friend: true, since: at }),
    ]);
    expect(roomHappenings(friends, { kind: "space", id: "s" })).toMatchObject([
      { kind: "together", user: aoi, room: "space:s", path: "/spaces/s" },
      { kind: "room", room: "hangout:h", path: "/spaces/hangouts/h" },
    ]);
    expect(roomHappenings(friends, null).map(({ kind }) => kind)).toEqual(["room", "room"]);
    expect([...openRooms(undefined, friends, null)]).toEqual(["space:s", "hangout:h"]);
    // Alone in one: whoever comes in later is told of with the next answer.
    expect([...openRooms(undefined, [], { kind: "space", id: "mine" })]).toEqual(["space:mine"]);
  });

  it("is what a friend listens to, one thing a friend, from when the song began", () => {
    const friend = create(social.FriendPlayingSchema, {
      user: { id: "aoi", handle: "aoi" },
      nowPlaying: { title: "Lilac", artist: "Mrs.", updatedAt: at, progressMs: 400 },
    });
    expect(musicHappenings([friend])).toMatchObject([
      { id: "music:aoi", kind: "music", at: "pin", startedAt: 600, title: "Lilac / Mrs." },
    ]);
  });
});

describe("plans", () => {
  const place = { name: "駅前", location: { lat: 35, lng: 139 } };
  const plan = (more: object) =>
    create(plans.PlanSchema, { id: "p", title: "花火", place, ...more } as object);

  it("stand at their place for their time, a day as a day of its own zone", () => {
    const timed = plan({ time: { start: { case: "startAt", value: at } } });
    const day = plan({
      time: { start: { case: "startDate", value: "2026-12-24" }, timeZone: "Asia/Tokyo" },
    });
    expect(planHappenings([timed, day], "UTC")).toMatchObject([
      {
        id: "plan:p",
        at: { lat: 35, lng: 139 },
        startedAt: 1_000,
        endedAt: 10_801_000,
        flag: { kind: "plan", id: "p" },
      },
      {
        startedAt: Date.UTC(2026, 11, 23, 15),
        endedAt: Date.UTC(2026, 11, 24, 15),
        allDay: true,
      },
    ]);
    expect(planHappenings([timed], "UTC")[0]?.user).toBeUndefined();
    const ofCommunity = { ...timed, community: create(plans.PlanCommunitySchema, { id: "c" }) };
    expect(planHappenings([timed, ofCommunity], "UTC").map((flag) => flag.emoji)).toEqual([
      "📅",
      "🎪",
    ]);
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
