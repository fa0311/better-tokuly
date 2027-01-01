import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { common, create, geo } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  AHEAD_MS,
  arrivals,
  countdown,
  FLIGHT_WAITS_MS,
  FRESH_MS,
  flightEnds,
  type Happening,
  isDrawn,
  joinedPairs,
  type LayerInput,
  type LayerState,
  mayTakeOff,
  NO_HAPPENINGS,
  nextLayer,
  pinnedChanged,
  STAYS_MS,
  takeOff,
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

/** What the server's list has: posted where its person was, or about a place. */
const listed = (
  id: string,
  userId: string,
  startedAt: number,
  is: "person" | "place" = "person",
  more: Partial<Happening> = {},
) => thing(id, userId, startedAt, { at: { lat: 35, lng: 139 }, where: { id, is }, ...more });

/** In a call with the viewer: only the pin vouches for it. */
const inCall = (id: string, userId: string, startedAt: number, more: Partial<Happening> = {}) =>
  thing(id, userId, startedAt, { kind: "together", room: "call:1", ...more });

const input = (more: Partial<LayerInput>): LayerInput => ({
  viewerId: "ren",
  now: NOON,
  friendIds: new Set(["aoi", "mei"]),
  pins: { aoi: pin("aoi", NOON), mei: pin("mei", NOON) },
  happenings: [],
  rooms: new Set(["call:1"]),
  ...more,
});

/** What a flight goes by: the layer as this input makes it. */
const seenIn = (more: Partial<LayerInput>, before = NO_HAPPENINGS) => ({
  ...nextLayer(before, input(more)),
  now: more.now ?? NOON,
});

const ids = (state: LayerState) => state.shown.map((happening) => happening.id);

describe("what is on the layer", () => {
  it("shows what the server lists, the most urgent first, without waiting for a pin", () => {
    const state = nextLayer(
      NO_HAPPENINGS,
      input({
        now: NOON + 2 * SECOND,
        happenings: [
          listed("note", "aoi", NOON + SECOND),
          listed("live", "aoi", NOON - 2 * MINUTE, "person", { kind: "live", at: "pin" }),
        ],
      }),
    );
    expect(ids(state)).toEqual(["live", "note"]);
    // What the list no longer has is gone at once.
    expect(ids(nextLayer(state, input({ now: NOON + 3 * SECOND })))).toEqual([]);
  });

  it("adds who joined the call with the next position, and lets one who left go with it", () => {
    const before = nextLayer(
      NO_HAPPENINGS,
      input({ happenings: [inCall("first", "aoi", NOON - MINUTE)] }),
    );
    const joined = [inCall("again", "aoi", NOON + MINUTE)];
    const waiting = nextLayer(before, input({ now: NOON + 2 * MINUTE, happenings: joined }));
    expect(ids(waiting)).toEqual(["first"]);
    const seen = nextLayer(
      waiting,
      input({
        now: NOON + 3 * MINUTE,
        pins: { aoi: pin("aoi", NOON + 3 * MINUTE) },
        happenings: joined,
      }),
    );
    expect(ids(seen)).toEqual(["again"]);
  });

  it("lets a post go after two days, and what ended at its end", () => {
    const happenings = [
      listed("old", "aoi", NOON - STAYS_MS),
      listed("young", "aoi", NOON - STAYS_MS + SECOND),
      listed("story", "aoi", NOON - MINUTE, "person", { kind: "story", endedAt: NOON }),
    ];
    expect(ids(nextLayer(NO_HAPPENINGS, input({ happenings })))).toEqual(["young"]);
  });

  it("keeps what the server gives while they are friends, wherever their pin is", () => {
    const happenings = [
      listed("cafe", "aoi", NOON - MINUTE, "place"),
      listed("here", "aoi", NOON - MINUTE),
    ];
    const hidden = nextLayer(NO_HAPPENINGS, input({ happenings, pins: {} }));
    expect(ids(hidden)).toEqual(["cafe", "here"]);
    const unfriended = input({ happenings, friendIds: new Set(["mei"]) });
    expect(ids(nextLayer(hidden, unfriended))).toEqual([]);
  });

  it("offers only the viewer's own to be taken off the map, where the server keeps a place", () => {
    expect(mayTakeOff(listed("mine", "ren", NOON), "ren")).toBe(true);
    expect(mayTakeOff(listed("theirs", "aoi", NOON), "ren")).toBe(false);
    expect(mayTakeOff(inCall("call", "ren", NOON), "ren")).toBe(false);
  });

  it("says when somebody came onto the map or left it, not at the first look", () => {
    const both = nextLayer(NO_HAPPENINGS, input({}));
    const one = nextLayer(both, input({ pins: { aoi: pin("aoi", NOON) } }));
    expect(pinnedChanged(NO_HAPPENINGS, both)).toBe(false);
    expect(pinnedChanged(both, one)).toBe(true);
    expect(pinnedChanged(one, both)).toBe(true);
    // A phone that fell silent is still on the map.
    const silent = nextLayer(
      both,
      input({ pins: { aoi: pin("aoi", NOON + 1), mei: pin("mei", 1) } }),
    );
    expect(pinnedChanged(both, silent)).toBe(false);
    expect(pinnedChanged(both, nextLayer(both, input({ now: NOON + 1 })))).toBe(false);
  });

  it("ends being together when the viewer leaves the call, whenever the others were seen", () => {
    const happenings = [thing("a", "aoi", NOON, { kind: "together", room: "call:1" })];
    const before = nextLayer(NO_HAPPENINGS, input({ happenings }));
    expect(ids(before)).toEqual(["a"]);
    expect(ids(nextLayer(before, input({ rooms: new Set() })))).toEqual([]);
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
    const first = nextLayer(NO_HAPPENINGS, input({ happenings: [listed("a", "aoi", NOON)] }));
    expect(arrivals(NO_HAPPENINGS, first, NOON)).toEqual([]);
    const second = nextLayer(
      first,
      input({
        friendIds: new Set(["aoi", "mei", "yui"]),
        happenings: [
          listed("a", "aoi", NOON),
          listed("b", "aoi", NOON),
          listed("cafe", "yui", NOON, "place"),
          listed("old", "aoi", NOON - FRESH_MS),
        ],
      }),
    );
    expect(arrivals(first, second, NOON).map(({ id }) => id)).toEqual(["b", "cafe"]);
  });

  it("pops nothing somebody did before they came back, also when the list brings it later", () => {
    const gone = nextLayer(NO_HAPPENINGS, input({ pins: {} }));
    const back = nextLayer(gone, input({ now: NOON + MINUTE }));
    const now = NOON + 2 * MINUTE;
    const told = nextLayer(
      back,
      input({ now, happenings: [listed("before", "aoi", NOON), listed("after", "aoi", now)] }),
    );
    expect(ids(told).sort()).toEqual(["after", "before"]);
    expect(arrivals(back, told, now).map(({ id }) => id)).toEqual(["after"]);
  });

  it("pops nothing again that was taken away with a person's things and given once more", () => {
    const happenings = [listed("cafe", "aoi", NOON, "place")];
    const first = nextLayer(NO_HAPPENINGS, input({ happenings }));
    const gone = nextLayer(first, input({ now: NOON + SECOND }));
    expect(ids(gone)).toEqual([]);
    const again = nextLayer(gone, input({ now: NOON + 2 * SECOND, happenings }));
    expect(ids(again)).toEqual(["cafe"]);
    expect(arrivals(gone, again, NOON + 2 * SECOND)).toEqual([]);
    // Too old to pop: not kept in mind any more.
    expect(nextLayer(gone, input({ now: NOON + FRESH_MS })).known).toEqual({});
  });

  it("is empty until every source has answered, and that answer is the first look", () => {
    const waiting = nextLayer(NO_HAPPENINGS, input({ happenings: undefined }));
    expect(waiting).toEqual(NO_HAPPENINGS);
    const first = nextLayer(waiting, input({ happenings: [listed("a", "aoi", NOON)] }));
    expect(ids(first)).toEqual(["a"]);
    expect(arrivals(waiting, first, NOON)).toEqual([]);
  });

  it("pops the first thing a friend does, whose pin was there without any", () => {
    const quiet = nextLayer(NO_HAPPENINGS, input({}));
    const posted = nextLayer(quiet, input({ happenings: [listed("a", "aoi", NOON)] }));
    expect(arrivals(quiet, posted, NOON).map(({ id }) => id)).toEqual(["a"]);
  });
});

describe("privacy", () => {
  /**
   * What still reaches Ren's device of what a frozen Aoi does: whether they are in Ren's call. What
   * they post is not told (the server's `ghost_property.rs`).
   */
  const DEEDS: ((at: number) => Happening[])[] = [
    () => [],
    (at) => [inCall("again", "aoi", at)],
    (at) => [inCall("call", "aoi", NOON - MINUTE, { endedAt: at })],
  ];

  /** What Ren sees minute by minute after Aoi froze their pin, while Aoi does `deeds`. */
  const watch = (deeds: ((at: number) => Happening[])[]) => {
    const seen: unknown[] = [];
    // Frozen at noon: no position after it, exactly like a phone that is off.
    let state = nextLayer(
      NO_HAPPENINGS,
      input({ happenings: [inCall("call", "aoi", NOON - MINUTE)] }),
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
    expect(still[0]).toMatchObject({ shown: [{ id: "call" }], pops: [] });
    expect(still.at(-1)).toEqual({ shown: [], pops: [] });
    for (const deed of DEEDS) expect(watch([deed, deed])).toEqual(still);
    expect(watch(DEEDS)).toEqual(still);
    expect(watch([...DEEDS].reverse())).toEqual(still);
  });

  it("a device clock that runs ahead does not vouch for what comes after the freeze", () => {
    // Frozen at noon, by a phone whose clock is a minute and a half ahead.
    const pins = { aoi: pin("aoi", NOON + 1.5 * MINUTE) };
    const happenings = [inCall("before", "aoi", NOON - SECOND)];
    let state = nextLayer(NO_HAPPENINGS, input({ pins, happenings }));
    for (let minute = 1; minute <= 5; minute++) {
      const later = [...happenings, inCall("after", "aoi", NOON + MINUTE)];
      state = nextLayer(state, input({ now: NOON + minute * MINUTE, pins, happenings: later }));
      expect(ids(state)).toEqual(["before"]);
    }
  });

  it("does not play again what someone did before they left the map and came back", () => {
    const happenings = [listed("note", "aoi", NOON - SECOND)];
    const before = nextLayer(NO_HAPPENINGS, input({ happenings }));
    const pins = { aoi: pin("aoi", NOON, { precision: geo.GhostMode.BLURRED }) };
    const blurred = nextLayer(before, input({ happenings, pins }));
    const back = nextLayer(blurred, input({ happenings }));
    expect(ids(back)).toEqual(["note"]);
    expect(arrivals(blurred, back, NOON)).toEqual([]);
  });

  it("draws no flight from or to a frozen friend for what they do", () => {
    const flight = {
      from: "aoi",
      to: "ren",
      by: ["aoi"],
      at: NOON + MINUTE,
      heardAt: NOON + MINUTE,
    };
    const at = (now: number) => flightEnds(flight, seenIn({ now }));
    expect(at(NOON + MINUTE)).toBe("wait");
    expect(at(NOON + MINUTE + FLIGHT_WAITS_MS)).toEqual({ from: null, to: "ren" });
  });

  it("flies from a friend once a position confirms them, and to them for the viewer's own gift", () => {
    const pins = { aoi: pin("aoi", NOON + 5) };
    const given = { from: "aoi", to: "ren", by: ["aoi"], at: NOON, heardAt: NOON };
    expect(flightEnds(given, seenIn({ now: NOON + 5, pins }))).toEqual({ from: "aoi", to: "ren" });
    const sent = { from: "ren", to: "aoi", by: ["ren"], at: NOON + MINUTE, heardAt: NOON + MINUTE };
    expect(flightEnds(sent, seenIn({ now: NOON + MINUTE }))).toEqual({ from: "ren", to: "aoi" });
    const blurred = { aoi: pin("aoi", NOON, { precision: geo.GhostMode.BLURRED }) };
    expect(flightEnds(sent, seenIn({ pins: blurred }))).toEqual({ from: "ren", to: null });
  });

  const happenings = [
    listed("note", "aoi", NOON - MINUTE),
    listed("live", "aoi", NOON - MINUTE, "person", { kind: "live", at: "pin" }),
    inCall("call", "aoi", NOON - MINUTE),
    listed("mei", "mei", NOON - MINUTE),
  ];
  const shared = nextLayer(NO_HAPPENINGS, input({ happenings }));
  const mei = pin("mei", NOON);

  it("takes nothing away that the server gave when a phone falls silent or a pin freezes", () => {
    const now = NOON + 11 * MINUTE;
    const silent = nextLayer(shared, input({ now, happenings }));
    expect(ids(silent).sort()).toEqual(["live", "mei", "note"]);
    // Told by the server while the pin is old: it pops as anything new does.
    const posted = nextLayer(
      silent,
      input({ now, happenings: [...happenings, listed("new", "aoi", now)] }),
    );
    expect(arrivals(silent, posted, now).map(({ id }) => id)).toEqual(["new"]);
  });

  it.each<[string, Partial<LayerInput>]>([
    ["blurs", { pins: { aoi: pin("aoi", NOON, { precision: geo.GhostMode.BLURRED }), mei } }],
    ["stops sharing", { pins: { aoi: pin("aoi", NOON, { paused: true }), mei } }],
    ["is removed from the map", { pins: { mei } }],
    ["unfriends or blocks", { friendIds: new Set(["mei"]) }],
    ["has not been seen for long", { pins: { aoi: pin("aoi", NOON - 11 * MINUTE), mei } }],
  ])("a call no longer shows when Aoi %s, and is not remembered", (_what, change) => {
    const after = nextLayer(shared, input({ happenings, ...change }));
    expect(ids(after)).not.toContain("call");
    expect(JSON.stringify(after.people)).not.toContain("call");
    // Back, but the source no longer has it: nothing returns from memory.
    expect(ids(nextLayer(after, input({ happenings: [] })))).toEqual([]);
  });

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
    expect(joinedPairs(state.shown, "me", new Set())).toEqual([["me", "mei"]]);
  });

  it("joins the friends in a room without the viewer one with the next", () => {
    const room = { kind: "room", room: "space:1" } as const;
    const shown = [
      thing("m", "mei", NOON, room),
      thing("a", "aoi", NOON, room),
      thing("r", "ren", NOON, room),
    ];
    expect(joinedPairs(shown, "me", new Set())).toEqual([
      ["aoi", "mei"],
      ["mei", "ren"],
    ]);
    expect(joinedPairs(shown.slice(0, 1), "me", new Set())).toEqual([]);
    expect(joinedPairs(shown, "me", new Set(["mei"]))).toEqual([["aoi", "ren"]]);
  });

  it("knows at once that the viewer came into the room or left it", () => {
    const inRoom = (kind: "room" | "together") =>
      input({
        pins: { mei },
        happenings: [thing("m", "mei", NOON - MINUTE, { kind, room: "space:1" })],
        rooms: new Set(["space:1"]),
      });
    const before = nextLayer(NO_HAPPENINGS, inRoom("room"));
    expect(before.shown[0]?.kind).toBe("room");
    expect(nextLayer(before, inRoom("together")).shown[0]?.kind).toBe("together");
  });
});

describe("plans", () => {
  const HOUR = 60 * MINUTE;
  const plan = (id: string, startedAt: number, endedAt: number) =>
    ({
      ...thing(id, "", startedAt, { kind: "plan", at: { lat: 1, lng: 2 }, endedAt }),
      user: undefined,
    }) satisfies Happening;

  it("stand at their place from three days before until they end, the soonest first, nobody's pin asked", () => {
    const state = nextLayer(
      NO_HAPPENINGS,
      input({
        pins: {},
        happenings: [
          plan("far", NOON + AHEAD_MS + MINUTE, NOON + AHEAD_MS + HOUR),
          plan("tomorrow", NOON + 24 * HOUR, NOON + 25 * HOUR),
          plan("running", NOON - HOUR, NOON + HOUR),
          plan("over", NOON - 2 * HOUR, NOON),
        ],
      }),
    );
    expect(ids(state)).toEqual(["running", "tomorrow"]);
  });

  it("stand there once: as the viewer's flag while it is up, else as what somebody did", () => {
    const flag = (startedAt: number) => ({
      ...plan("plan:p", startedAt, startedAt + HOUR),
      flag: { kind: "plan" as const, id: "p" },
      subjectId: "p",
    });
    const did = (id: string, userId: string, more: Partial<Happening> = {}) =>
      listed(id, userId, NOON - MINUTE, "place", { kind: "other", subjectId: "p", ...more });
    const shown = (...happenings: Happening[]) =>
      nextLayer(NO_HAPPENINGS, input({ happenings })).shown;
    const drawn = (...happenings: Happening[]) => shown(...happenings).map(({ id }) => id);

    const made = did("made", "aoi");
    expect(drawn(made)).toEqual(["made"]);
    expect(drawn(made, did("mine", "ren"), flag(NOON + HOUR))).toEqual(["plan:p"]);
    // Of another plan, and of what is no plan, it takes nothing.
    const others = [did("other", "aoi", { subjectId: "q" }), did("none", "aoi", { subjectId: "" })];
    expect(drawn(...others, flag(NOON + HOUR))).toEqual(["plan:p", "none", "other"]);
    // The flag is not up yet, or no more: what they did is there as in their reel.
    expect(drawn(made, flag(NOON + AHEAD_MS + MINUTE))).toEqual(["made"]);
    expect(drawn(did("aoi was", "aoi"), did("mei was", "mei"), flag(NOON - HOUR))).toEqual([
      "aoi was",
      "mei was",
    ]);

    expect(isDrawn(shown(made), "p")).toBe(true);
    expect(isDrawn(shown(made, flag(NOON + HOUR)), "p")).toBe(true);
    expect(isDrawn(shown(made, flag(NOON + HOUR)), "q")).toBe(false);
  });

  it("count down in the unit that says it", () => {
    const left = (ms: number, allDay = false) => countdown({ startedAt: NOON + ms, allDay }, NOON);
    expect(left(-MINUTE)).toEqual({ unit: "now", count: 0 });
    expect(left(90 * SECOND)).toEqual({ unit: "minutes", count: 2 });
    expect(left(HOUR)).toEqual({ unit: "minutes", count: 60 });
    expect(left(5 * HOUR)).toEqual({ unit: "hours", count: 5 });
    expect(left(47 * HOUR)).toEqual({ unit: "days", count: 2 });
    expect(left(-HOUR, true)).toEqual({ unit: "today", count: 0 });
    expect(left(3 * HOUR, true)).toEqual({ unit: "days", count: 1 });
  });
});

describe("flights", () => {
  const at = NOON + SECOND;
  const told = { at, heardAt: at };
  const bump = {
    id: "b",
    kind: "bump" as const,
    from: "aoi",
    to: "mei",
    by: ["aoi", "mei"],
    ...told,
  };
  const gift = { id: "g", kind: "gift" as const, from: "aoi", to: "ren", by: ["aoi"], ...told };
  const seen = (...people: string[]) => ({
    aoi: pin("aoi", people.includes("aoi") ? at + SECOND : NOON),
    mei: pin("mei", people.includes("mei") ? at + SECOND : NOON),
  });

  it("wait for the positions that confirm them, then go", () => {
    const early = takeOff([bump, gift], seenIn({ now: at, pins: seen() }));
    expect(early).toEqual({ off: [], waiting: [bump, gift] });
    const { off } = takeOff(early.waiting, seenIn({ now: at + SECOND, pins: seen("aoi", "mei") }));
    expect(off).toEqual([
      { flight: bump, from: "aoi", to: "mei" },
      { flight: gift, from: "aoi", to: "ren" },
    ]);
  });

  it("wait from when this device heard of them: a busy phone is told late", () => {
    const heardAt = at + 2 * FLIGHT_WAITS_MS;
    const heard = { ...bump, heardAt };
    const { waiting } = takeOff([heard], seenIn({ now: heardAt + SECOND, pins: seen("aoi") }));
    expect(waiting).toEqual([heard]);
    const over = seenIn({ now: heardAt + FLIGHT_WAITS_MS, pins: seen("aoi") });
    expect(takeOff(waiting, over)).toEqual({ off: [], waiting: [] });
  });

  it("tell nothing of a bump with a frozen friend, and let their gift come from the edge", () => {
    const late = seenIn({ now: at + FLIGHT_WAITS_MS, pins: seen("mei") });
    expect(takeOff([bump, gift], late)).toEqual({
      off: [{ flight: gift, from: null, to: "ren" }],
      waiting: [],
    });
  });

  it("tell nothing of it when the frozen friend's clock runs ahead of the bump", () => {
    const pins = { aoi: pin("aoi", at + MINUTE), mei: pin("mei", NOON) };
    const before = nextLayer(NO_HAPPENINGS, input({ now: NOON, pins }));
    const now = at + FLIGHT_WAITS_MS;
    const later = { ...pins, mei: pin("mei", now) };
    expect(takeOff([bump], seenIn({ now, pins: later }, before))).toEqual({ off: [], waiting: [] });
  });
});

describe("a drop", () => {
  const drop = (more: Partial<Happening> = {}) =>
    listed("d", "aoi", NOON - 20 * 24 * 60 * MINUTE, "place", {
      kind: "drop",
      drop: { id: "d", state: "sealed", foundBy: [] },
      endedAt: NOON + MINUTE,
      ...more,
    });
  const shown = (happening: Happening) =>
    ids(nextLayer(NO_HAPPENINGS, input({ happenings: [happening] })));

  it("stands long after a post has left, and not a moment longer than it lasts", () => {
    expect(shown(drop())).toEqual(["d"]);
    expect(shown(drop({ endedAt: NOON - 1 }))).toEqual([]);
  });

  it("is deleted, never only taken off the map", () => {
    expect(mayTakeOff(drop(), "aoi")).toBe(false);
  });
});
