import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { common, create, geo } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  arrivals,
  FLIGHT_WAITS_MS,
  FRESH_MS,
  flightEnds,
  gatheredRooms,
  type Happening,
  type LayerInput,
  type LayerState,
  NO_HAPPENINGS,
  nextLayer,
  STAYS_MS,
} from "./model";

const NOON = Date.UTC(2026, 11, 23, 12);
const SECOND = 1000;
const MINUTE = 60 * SECOND;

const user = (id: string) => create(common.UserSummarySchema, { id, displayName: id });

const pin = (
  userId: string,
  seenAt: number,
  { precision = geo.GhostMode.PRECISE, paused = false, online = false } = {},
) =>
  create(geo.FriendLocationSchema, {
    userId,
    precision,
    online,
    sharingPaused: paused,
    position: { lat: 35.68, lng: 139.76 },
    recordedAt: timestampFromMs(seenAt),
  });

const thing = (id: string, userId: string, startedAt: number, more: Partial<Happening> = {}) =>
  ({
    id,
    kind: "post",
    user: user(userId),
    at: "pin",
    startedAt,
    path: `/${id}`,
    emoji: "📝",
    title: id,
    ...more,
  }) satisfies Happening;

const input = (more: Partial<LayerInput>): LayerInput => ({
  viewerId: "ren",
  now: NOON,
  friendIds: new Set(["aoi", "mei"]),
  pins: { aoi: pin("aoi", NOON), mei: pin("mei", NOON) },
  happenings: [],
  viewerRooms: new Set(["call:1"]),
  ...more,
});

const ids = (state: LayerState) => state.shown.map((happening) => happening.id);

describe("what is on the layer", () => {
  it("shows what a friend did up to when they were last seen, the most urgent first", () => {
    const state = nextLayer(
      NO_HAPPENINGS,
      input({
        happenings: [
          thing("note", "aoi", NOON - MINUTE),
          thing("live", "aoi", NOON - 2 * MINUTE, { kind: "live" }),
          thing("later", "aoi", NOON + SECOND),
        ],
      }),
    );
    expect(ids(state)).toEqual(["live", "note"]);
  });

  it("adds a new thing with the next position, and lets an ended one go with it", () => {
    const before = nextLayer(
      NO_HAPPENINGS,
      input({ happenings: [thing("live", "aoi", NOON - MINUTE, { kind: "live" })] }),
    );
    const posted = [thing("note", "aoi", NOON + MINUTE)];
    const waiting = nextLayer(before, input({ now: NOON + 2 * MINUTE, happenings: posted }));
    expect(ids(waiting)).toEqual(["live"]);
    const seen = nextLayer(
      waiting,
      input({
        now: NOON + 3 * MINUTE,
        pins: { aoi: pin("aoi", NOON + 3 * MINUTE) },
        happenings: posted,
      }),
    );
    expect(ids(seen)).toEqual(["note"]);
  });

  it("takes in what a slower source tells of the time before the last position", () => {
    const first = nextLayer(NO_HAPPENINGS, input({}));
    const later = nextLayer(
      first,
      input({ now: NOON + MINUTE, happenings: [thing("note", "aoi", NOON - MINUTE)] }),
    );
    expect(ids(later)).toEqual(["note"]);
  });

  it("lets each kind go after its time", () => {
    const old = thing("note", "aoi", NOON - STAYS_MS.post);
    expect(ids(nextLayer(NO_HAPPENINGS, input({ happenings: [old] })))).toEqual([]);
    const atPlace = { ...old, at: { lat: 35, lng: 139 } };
    expect(ids(nextLayer(NO_HAPPENINGS, input({ happenings: [atPlace] })))).toEqual(["note"]);
  });

  it("takes away at once what was watched or taken back", () => {
    const happenings = [thing("story", "aoi", NOON - MINUTE, { kind: "story" })];
    const before = nextLayer(NO_HAPPENINGS, input({ happenings }));
    expect(ids(nextLayer(before, input({ withdrawn: new Set(["story"]) })))).toEqual([]);
  });

  it("ends being together when the viewer leaves the call, whenever the others were seen", () => {
    const happenings = [thing("a", "aoi", NOON, { kind: "together", room: "call:1" })];
    const before = nextLayer(NO_HAPPENINGS, input({ happenings }));
    expect(ids(before)).toEqual(["a"]);
    expect(ids(nextLayer(before, input({ viewerRooms: new Set() })))).toEqual([]);
  });

  it("shows the viewer's own things and those of nobody without a position", () => {
    const happenings = [
      thing("mine", "ren", NOON - SECOND),
      thing("plan", "", NOON - SECOND, { user: undefined, kind: "plan", at: { lat: 1, lng: 2 } }),
    ];
    expect(ids(nextLayer(NO_HAPPENINGS, input({ pins: {}, happenings })))).toEqual([
      "plan",
      "mine",
    ]);
  });

  it("pops what is new and young, and nothing at the first look or for another account", () => {
    const first = nextLayer(NO_HAPPENINGS, input({ happenings: [thing("a", "aoi", NOON)] }));
    expect(arrivals(NO_HAPPENINGS, first, NOON)).toEqual([]);
    const second = nextLayer(
      first,
      input({
        happenings: [
          thing("a", "aoi", NOON),
          thing("b", "aoi", NOON),
          thing("old", "aoi", NOON - FRESH_MS),
        ],
      }),
    );
    expect(arrivals(first, second, NOON).map(({ id }) => id)).toEqual(["b"]);
  });

  it("is empty until every source has answered, and that answer is the first look", () => {
    const waiting = nextLayer(NO_HAPPENINGS, input({ happenings: undefined }));
    expect(waiting).toEqual(NO_HAPPENINGS);
    const first = nextLayer(waiting, input({ happenings: [thing("a", "aoi", NOON)] }));
    expect(ids(first)).toEqual(["a"]);
    expect(arrivals(waiting, first, NOON)).toEqual([]);
  });

  it("pops the first thing a friend does, whose pin was there without any", () => {
    const quiet = nextLayer(NO_HAPPENINGS, input({}));
    const posted = nextLayer(quiet, input({ happenings: [thing("a", "aoi", NOON)] }));
    expect(arrivals(quiet, posted, NOON).map(({ id }) => id)).toEqual(["a"]);
  });
});

describe("privacy", () => {
  /** Everything Aoi can do that reaches Ren's sources, as what the sources then say. */
  const DEEDS: ((at: number) => Happening[])[] = [
    () => [],
    (at) => [thing("note-2", "aoi", at)],
    (at) => [thing("live-2", "aoi", at, { kind: "live" })],
    (at) => [thing("live-1", "aoi", NOON - MINUTE, { kind: "live", endedAt: at })],
    (at) => [thing("story-2", "aoi", at, { kind: "story" })],
    (at) => [thing("call", "aoi", at, { kind: "together", room: "call:1" })],
    (at) => [thing("moment", "aoi", at, { at: { lat: 35, lng: 139 } })],
    (at) => [thing("quest", "aoi", at, { kind: "other" })],
  ];

  /** What Ren sees minute by minute after Aoi froze their pin, while Aoi does `deeds`. */
  const watch = (deeds: ((at: number) => Happening[])[]) => {
    const seen: unknown[] = [];
    // Frozen at noon: no position after it, exactly like a phone that is off.
    let state = nextLayer(
      NO_HAPPENINGS,
      input({
        happenings: [
          thing("live-1", "aoi", NOON - MINUTE, { kind: "live" }),
          thing("note-1", "aoi", NOON - MINUTE),
        ],
      }),
    );
    for (let minute = 1; minute <= 20; minute++) {
      const now = NOON + minute * MINUTE;
      const deed = deeds[minute % deeds.length] as (at: number) => Happening[];
      const next = nextLayer(
        state,
        input({
          now,
          // Whether they have the app open stays visible, and must change nothing here.
          pins: { aoi: pin("aoi", NOON, { online: deeds.length > 1 }) },
          happenings: deed(now - 30 * SECOND),
        }),
      );
      seen.push({ shown: next.shown, pops: arrivals(state, next, now) });
      state = next;
    }
    return seen;
  };

  it("with Aoi frozen for Ren, the layer Ren sees is the same whatever Aoi does", () => {
    const still = watch([() => []]);
    expect(still[0]).toMatchObject({ shown: [{ id: "live-1" }, { id: "note-1" }], pops: [] });
    expect(still.at(-1)).toEqual({ shown: [], pops: [] });
    for (const deed of DEEDS) expect(watch([deed, deed])).toEqual(still);
    expect(watch(DEEDS)).toEqual(still);
    expect(watch([...DEEDS].reverse())).toEqual(still);
  });

  it("a device clock that runs ahead does not vouch for what comes after the freeze", () => {
    // Frozen at noon, by a phone whose clock is a minute and a half ahead.
    const pins = { aoi: pin("aoi", NOON + 1.5 * MINUTE) };
    const happenings = [thing("before", "aoi", NOON - SECOND)];
    let state = nextLayer(NO_HAPPENINGS, input({ pins, happenings }));
    for (let minute = 1; minute <= 5; minute++) {
      const later = [...happenings, thing("after", "aoi", NOON + MINUTE)];
      state = nextLayer(state, input({ now: NOON + minute * MINUTE, pins, happenings: later }));
      expect(ids(state)).toEqual(["before"]);
    }
  });

  it("does not play again what someone did before they left the map and came back", () => {
    const happenings = [thing("note", "aoi", NOON - SECOND)];
    const before = nextLayer(NO_HAPPENINGS, input({ happenings }));
    const pins = { aoi: pin("aoi", NOON, { precision: geo.GhostMode.BLURRED }) };
    const blurred = nextLayer(before, input({ happenings, pins }));
    const back = nextLayer(blurred, input({ happenings }));
    expect(ids(back)).toEqual(["note"]);
    expect(arrivals(blurred, back, NOON)).toEqual([]);
  });

  it("draws no flight from or to a frozen friend for what they do", () => {
    const flight = { from: "aoi", to: "ren", by: ["aoi"], at: NOON + MINUTE };
    const at = (now: number) => flightEnds(flight, input({ now }));
    expect(at(NOON + MINUTE)).toBe("wait");
    expect(at(NOON + MINUTE + FLIGHT_WAITS_MS)).toEqual({ from: null, to: "ren" });
  });

  it("flies from a friend once a position confirms them, and to them for the viewer's own gift", () => {
    const pins = { aoi: pin("aoi", NOON + 5) };
    const given = { from: "aoi", to: "ren", by: ["aoi"], at: NOON };
    expect(flightEnds(given, input({ now: NOON + 5, pins }))).toEqual({ from: "aoi", to: "ren" });
    const sent = { from: "ren", to: "aoi", by: ["ren"], at: NOON + MINUTE };
    expect(flightEnds(sent, input({ now: NOON + MINUTE }))).toEqual({ from: "ren", to: "aoi" });
    const blurred = { aoi: pin("aoi", NOON, { precision: geo.GhostMode.BLURRED }) };
    expect(flightEnds(sent, input({ pins: blurred }))).toEqual({ from: "ren", to: null });
  });

  const happenings = [
    thing("note", "aoi", NOON - MINUTE),
    thing("place", "aoi", NOON - MINUTE, { at: { lat: 35, lng: 139 } }),
    thing("mei", "mei", NOON - MINUTE),
  ];
  const shared = nextLayer(NO_HAPPENINGS, input({ happenings }));
  const mei = pin("mei", NOON);

  it.each<[string, Partial<LayerInput>]>([
    ["blurs", { pins: { aoi: pin("aoi", NOON, { precision: geo.GhostMode.BLURRED }), mei } }],
    ["stops sharing", { pins: { aoi: pin("aoi", NOON, { paused: true }), mei } }],
    ["is removed from the map", { pins: { mei } }],
    ["unfriends or blocks", { friendIds: new Set(["mei"]) }],
    ["has not been seen for long", { pins: { aoi: pin("aoi", NOON - 11 * MINUTE), mei } }],
  ])(
    "everything of a friend leaves at once when Aoi %s, and is not remembered",
    (_what, change) => {
      const after = nextLayer(shared, input({ happenings, ...change }));
      expect(ids(after)).toEqual(["mei"]);
      expect(JSON.stringify(after.people)).not.toContain("note");
      // Back, but the source no longer has it: nothing returns from memory.
      expect(ids(nextLayer(after, input({ happenings: [] })))).toEqual(["mei"]);
    },
  );

  it("another account starts from nothing", () => {
    const other = nextLayer(shared, input({ viewerId: "yui", happenings: [] }));
    expect(other.shown).toEqual([]);
    expect(other.people).toMatchObject({});
  });

  it("joins by a line only the people of one room who are on the layer", () => {
    const room = { kind: "together", room: "call:1" } as const;
    const state = nextLayer(
      NO_HAPPENINGS,
      input({
        pins: { aoi: pin("aoi", NOON - 11 * MINUTE), mei },
        happenings: [
          thing("a", "aoi", NOON - 20 * MINUTE, room),
          thing("m", "mei", NOON - MINUTE, room),
        ],
      }),
    );
    expect([...gatheredRooms(state.shown)]).toEqual([["call:1", ["mei"]]]);
  });
});
