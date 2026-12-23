import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { chat, create, feed, live, moments, notes, spaces } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  activityEntries,
  activityHappenings,
  callHappenings,
  liveHappenings,
  mapStoryHappenings,
  merged,
  momentHappenings,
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
        more: [entry("short.published", { location: { lat: 1, lng: 2 } as never })],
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
    const visit = entry("geo.visit", { path: "/map", location: { lat: 1, lng: 2 } as never });
    const reels = [create(feed.MapStoryReelSchema, { user: aoi, items: [{ activity: visit }] })];
    expect(mapStoryHappenings(reels)).toMatchObject([{ kind: "other", path: "" }]);
  });

  it("told by the map stories too, counts once", () => {
    const located = entry("note.posted", { location: { lat: 1, lng: 2 } as never });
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
  const location = { lat: 1, lng: 2 };
  expect(
    momentHappenings([
      moment("a", { location }),
      moment("b", {}),
      moment("c", { location, locked: true }),
      moment("d", { location, mine: true }),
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
