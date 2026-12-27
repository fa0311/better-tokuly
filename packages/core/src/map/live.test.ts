import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { create, geo } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  askedForSnapshot,
  cleared,
  NO_LOCATIONS as EMPTY,
  type LiveLocations,
  withKeptPins,
  withLocation,
  withoutFriend,
  withPresence,
  withSnapshot,
} from "./live";

const location = (
  userId: string,
  online: boolean,
  { minute = 0, lat = 35.68, precision = geo.GhostMode.PRECISE } = {},
) =>
  create(geo.FriendLocationSchema, {
    userId,
    online,
    precision,
    position: { lat, lng: 139.76 },
    recordedAt: timestampFromMs(Date.UTC(2026, 10, 28, 12, minute)),
  });

/** A snapshot read when the viewer had been sent `removalSequence` numbered changes. */
const snapshot = (locations: geo.FriendLocation[], removalSequence = 0n) => ({
  locations,
  removalSequence,
});

/** A snapshot asked for now and answered at once. */
const answer = (live: LiveLocations, read: ReturnType<typeof snapshot>) => {
  const asking = askedForSnapshot(live);
  return withSnapshot(asking, read, asking.asked);
};

describe("live locations", () => {
  it("indexes a snapshot by friend and keeps only who is online", () => {
    const live = answer(EMPTY, snapshot([location("aoi", true), location("ren", false)]));
    expect(Object.keys(live.friends)).toEqual(["aoi", "ren"]);
    expect(live.online).toEqual({ aoi: true });
  });

  it("takes a friend's new location and drops one who left", () => {
    const live = withLocation(
      answer(EMPTY, snapshot([location("aoi", true)])),
      location("aoi", false),
    );
    expect(live.online.aoi).toBe(false);
    expect(withoutFriend(live, "aoi").friends).toEqual({});
  });

  it("keeps a pushed pin newer than a snapshot that arrives after it", () => {
    const pushed = withLocation(EMPTY, location("aoi", true, { minute: 5, lat: 35.7 }));
    const live = answer(
      pushed,
      snapshot([location("aoi", false, { minute: 4 }), location("ren", true, { minute: 4 })]),
    );
    expect(live.friends.aoi?.position?.lat).toBe(35.7);
    expect(live.online).toEqual({ aoi: true, ren: true });
  });

  it("takes the snapshot's pin when it is the newer one, and drops who is not in it", () => {
    const held = withLocation(EMPTY, location("aoi", true, { minute: 4 }));
    const live = answer(
      withLocation(held, location("ren", true)),
      snapshot([location("aoi", false, { minute: 5, lat: 35.7 })]),
    );
    expect(live.friends.aoi?.position?.lat).toBe(35.7);
    expect(live.online).toEqual({});
    expect(Object.keys(live.friends)).toEqual(["aoi"]);
  });

  it("keeps a blurred pin against a precise one, whose time is not rounded", () => {
    const blurred = location("aoi", true, { minute: 0, precision: geo.GhostMode.BLURRED });
    const live = answer(
      withLocation(EMPTY, blurred),
      snapshot([location("aoi", true, { minute: 3 })]),
    );
    expect(live.friends.aoi?.precision).toBe(geo.GhostMode.BLURRED);
  });

  it("keeps a friend removed after the snapshot was read off the map", () => {
    const held = answer(EMPTY, snapshot([location("aoi", true), location("ren", true)], 2n));
    const asking = askedForSnapshot(held);
    const removed = withoutFriend(asking, "aoi", 3n);
    const late = withSnapshot(
      removed,
      snapshot([location("aoi", true), location("ren", true)], 2n),
      asking.asked,
    );
    expect(Object.keys(late.friends)).toEqual(["ren"]);
    expect(late.online).toEqual({ ren: true });
    expect(Object.keys(late.removed)).toEqual(["aoi"]);
  });

  it("forgets a removal once a snapshot asked for after it is applied", () => {
    const removed = withoutFriend(withLocation(EMPTY, location("aoi", true)), "aoi", 3n);
    const read = answer(removed, snapshot([], 3n));
    expect(read.removed).toEqual({});
  });

  it("keeps a removal against a snapshot asked for before it, answering late", () => {
    const first = askedForSnapshot(withLocation(EMPTY, location("aoi", true)));
    const removed = withoutFriend(first, "aoi", 3n);
    const second = askedForSnapshot(removed);
    const newer = withSnapshot(second, snapshot([], 3n), second.asked);
    const older = withSnapshot(newer, snapshot([location("aoi", true)], 2n), first.asked);
    expect(older.friends).toEqual({});
    // The late answer to the first snapshot is the one the removal guards against.
    const late = withSnapshot(removed, snapshot([location("aoi", true)], 2n), first.asked);
    expect(late.friends).toEqual({});
    expect(Object.keys(late.removed)).toEqual(["aoi"]);
  });

  it("takes back a friend accepted again after the server's count started over", () => {
    // Removed as number 5; the count is lost, and the new friendship's pin never arrives.
    const removed = withoutFriend(withLocation(EMPTY, location("aoi", true)), "aoi", 5n);
    const read = answer(removed, snapshot([location("aoi", true)], 1n));
    expect(Object.keys(read.friends)).toEqual(["aoi"]);
    expect(read.removed).toEqual({});
  });

  it("takes a friend back from a snapshot read after the removal, or from a new pin", () => {
    const removed = withoutFriend(withLocation(EMPTY, location("aoi", true)), "aoi", 3n);
    expect(Object.keys(answer(removed, snapshot([location("aoi", true)], 3n)).friends)).toEqual([
      "aoi",
    ]);
    const back = withLocation(removed, location("aoi", true, { minute: 5 }));
    expect(Object.keys(answer(back, snapshot([location("aoi", true)], 2n)).friends)).toEqual([
      "aoi",
    ]);
  });

  it("orders nothing by a removal the server did not number", () => {
    const removed = withoutFriend(withLocation(EMPTY, location("aoi", true)), "aoi");
    expect(removed.friends).toEqual({});
    expect(Object.keys(answer(removed, snapshot([location("aoi", true)])).friends)).toEqual([
      "aoi",
    ]);
  });

  it("keeps a friend who appeared after the snapshot was read, though it lacks them", () => {
    const asking = askedForSnapshot(answer(EMPTY, snapshot([location("ren", true)], 4n)));
    const accepted = withLocation(asking, location("aoi", true), 5n);
    const late = withSnapshot(accepted, snapshot([location("ren", true)], 4n), asking.asked);
    expect(Object.keys(late.friends).sort()).toEqual(["aoi", "ren"]);
    expect(late.online).toEqual({ aoi: true, ren: true });
  });

  it("keeps a friend whose first position was pushed while a snapshot was on its way", () => {
    // A friend already: their first position has no number.
    const asking = askedForSnapshot(answer(EMPTY, snapshot([location("ren", true)], 4n)));
    const pushed = withLocation(asking, location("aoi", true));
    const late = withSnapshot(pushed, snapshot([location("ren", true)], 4n), asking.asked);
    expect(Object.keys(late.friends).sort()).toEqual(["aoi", "ren"]);
    // Taken off after it, they are gone; and a snapshot asked for later has the last word.
    expect(Object.keys(withoutFriend(late, "aoi", 5n).friends)).toEqual(["ren"]);
    expect(Object.keys(answer(late, snapshot([location("ren", true)], 4n)).friends)).toEqual([
      "ren",
    ]);
  });

  it("drops a friend who appeared when the snapshot, read after that, lacks them", () => {
    const asking = askedForSnapshot(EMPTY);
    const accepted = withLocation(asking, location("aoi", true), 5n);
    const read = withSnapshot(accepted, snapshot([], 5n), asking.asked);
    expect(read.friends).toEqual({});
  });

  it("orders nothing by an appearance from before the snapshot was asked for", () => {
    // A number from before a count that started over cannot keep a friend.
    const accepted = withLocation(EMPTY, location("aoi", true), 9n);
    const read = answer(accepted, snapshot([], 0n));
    expect(read.friends).toEqual({});
    expect(read.appeared).toEqual({});
  });

  it("drops the answer to a snapshot asked for before the one already applied", () => {
    const first = askedForSnapshot(EMPTY);
    const second = askedForSnapshot(first);
    const newer = withSnapshot(second, snapshot([location("aoi", true)]), second.asked);
    const older = withSnapshot(newer, snapshot([]), first.asked);
    expect(Object.keys(older.friends)).toEqual(["aoi"]);
  });

  describe("a pin that arrives after what was read later", () => {
    const precise = (minute: number) => location("aoi", true, { minute, lat: 35.7 });
    const blurred = location("aoi", true, { minute: 0, precision: geo.GhostMode.BLURRED });

    it("does not bring back a friend who was taken off", () => {
      const removed = withoutFriend(withLocation(EMPTY, precise(4), 0n, 6n), "aoi", 7n);
      const late = withLocation(removed, precise(5), 0n, 6n);
      expect(late.friends).toEqual({});
      expect(late.online.aoi).toBe(removed.online.aoi);
      // Nor once a snapshot said the same.
      const read = answer(late, snapshot([], 7n));
      expect(withLocation(read, precise(5), 0n, 6n).friends).toEqual({});
      // One read after it does: they are friends again.
      expect(withLocation(read, precise(5), 8n, 8n).friends.aoi).toBeDefined();
    });

    it("does not show the precise place again of a friend who blurred it", () => {
      const told = withLocation(withLocation(EMPTY, precise(4), 0n, 6n), blurred, 7n, 7n);
      expect(withLocation(told, precise(5), 0n, 6n).friends.aoi).toBe(blurred);
      expect(withLocation(told, precise(5), 6n, 6n).friends.aoi).toBe(blurred);
      // Precise again by a later change, and by an ordinary pin read after that.
      expect(withLocation(told, precise(5), 8n, 8n).friends.aoi).toEqual(precise(5));
      expect(withLocation(told, precise(5), 0n, 7n).friends.aoi).toEqual(precise(5));
    });

    it("does not send a friend back to where they were before", () => {
      const live = withLocation(EMPTY, precise(5), 0n, 6n);
      expect(withLocation(live, precise(4), 0n, 6n).friends.aoi).toEqual(precise(5));
      // A change of what is seen may: a frozen pin is older than the live one.
      expect(withLocation(live, precise(4), 7n, 7n).friends.aoi).toEqual(precise(4));
    });

    it("is taken when the server says nothing of when it was read", () => {
      const removed = withoutFriend(EMPTY, "aoi", 7n);
      expect(withLocation(removed, precise(5)).friends.aoi).toBeDefined();
    });

    it("is taken once a snapshot shows that the server's count started over", () => {
      const read = answer(withoutFriend(EMPTY, "aoi", 7n), snapshot([], 1n));
      expect(withLocation(read, precise(5), 0n, 1n).friends.aoi).toBeDefined();
    });
  });

  it("keeps how a friend is seen since the snapshot was read", () => {
    const blurred = location("aoi", true, { precision: geo.GhostMode.BLURRED });
    const asking = askedForSnapshot(withLocation(EMPTY, blurred, 0n, 6n));
    const told = withLocation(asking, location("aoi", true, { minute: 5 }), 7n, 7n);
    const late = withSnapshot(told, snapshot([blurred], 6n), asking.asked);
    expect(late.friends.aoi?.precision).toBe(geo.GhostMode.PRECISE);
  });

  it("shows the pins the device kept until this run hears of each friend", () => {
    const kept = withKeptPins(EMPTY, [
      location("aoi", true, { precision: geo.GhostMode.BLURRED }),
      location("ren", true),
      location("mio", true),
    ]);
    // Where they were last seen; nobody is online on the word of the last run.
    expect(Object.keys(kept.friends).sort()).toEqual(["aoi", "mio", "ren"]);
    expect(kept.friends.aoi?.online).toBe(false);
    expect(kept.online).toEqual({});

    // A push is this run's word: the first snapshot keeps it when it is the newer one.
    const pushed = withLocation(kept, location("ren", true, { minute: 9 }));
    // The snapshot replaces a kept pin whatever its precision was, and drops who is not in it.
    const read = answer(
      pushed,
      snapshot([location("aoi", true, { minute: 5 }), location("ren", true, { minute: 5 })]),
    );
    expect(read.friends.aoi?.precision).toBe(geo.GhostMode.PRECISE);
    expect(read.friends.ren?.recordedAt).toEqual(location("ren", true, { minute: 9 }).recordedAt);
    expect(read.friends.mio).toBeUndefined();
    expect(read.kept).toEqual({});
  });

  it("never puts a kept pin over what this run already heard", () => {
    const live = withoutFriend(
      withLocation(EMPTY, location("aoi", true, { minute: 3 })),
      "ren",
      2n,
    );
    const kept = withKeptPins(live, [location("aoi", false), location("ren", false)]);
    expect(kept.friends.aoi?.online).toBe(true);
    expect(kept.friends.ren).toBeUndefined();
    expect(kept.kept).toEqual({});
  });

  it("drops the answers to snapshots asked for before everything was forgotten", () => {
    const asking = askedForSnapshot(EMPTY);
    const forgotten = cleared(withLocation(asking, location("aoi", true), 5n));
    const late = withSnapshot(forgotten, snapshot([location("aoi", true)]), asking.asked);
    expect(late.friends).toEqual({});
    expect(late.appeared).toEqual({});
  });

  it("keeps who came online or went offline while a snapshot was on its way", () => {
    const held = answer(
      EMPTY,
      snapshot([location("aoi", false, { minute: 1 }), location("ren", true)]),
    );
    const asking = askedForSnapshot(held);
    // Pushed while it was being read: aoi came online, ren went offline.
    const pushed = withPresence(withPresence(asking, "aoi", true), "ren", false);
    // The snapshot's pin of aoi is newer, of ren as old as the held one; its online states are older.
    const live = withSnapshot(
      pushed,
      snapshot([location("aoi", false, { minute: 2 }), location("ren", true)]),
      asking.asked,
    );
    expect(live.online).toEqual({ aoi: true });
    expect(live.friends.aoi?.recordedAt).toEqual(location("aoi", false, { minute: 2 }).recordedAt);
  });

  it("takes the online state of a snapshot asked for after the push", () => {
    const pushed = withPresence(answer(EMPTY, snapshot([location("aoi", false)])), "aoi", true);
    const live = answer(pushed, snapshot([location("aoi", false)]));
    expect(live.online).toEqual({});
    expect(live.presence).toEqual({});
  });

  it("never puts someone on the map for being online", () => {
    const asking = askedForSnapshot(answer(EMPTY, snapshot([location("aoi", true)])));
    const pushed = withPresence(asking, "stranger", true);
    const live = withSnapshot(pushed, snapshot([location("aoi", true)]), asking.asked);
    expect(Object.keys(live.friends)).toEqual(["aoi"]);
    expect(live.online).toEqual({ aoi: true });
  });
});
