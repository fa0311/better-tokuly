import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClient } from "@tanstack/query-core";
import { create, geo, social } from "@tokuly/api";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { mapKeys } from "./keys";
import {
  askedForSnapshot,
  type LiveLocations,
  NO_LOCATIONS,
  withLocation,
  withoutFriend,
  withPresence,
  withSnapshot,
} from "./live";
import { type FriendPositions, friendsTold, keepSnapshots, readPositions } from "./sync";

let live: LiveLocations;
/** The least an app's store does. */
const positions: FriendPositions = {
  upsert: (location, sequence, read) => {
    live = withLocation(live, location, sequence, read);
  },
  remove: (userId, sequence) => {
    live = withoutFriend(live, userId, sequence);
  },
  setOnline: (userId, online) => {
    live = withPresence(live, userId, online);
  },
  askSnapshot: () => {
    live = askedForSnapshot(live);
    return live.asked;
  },
  setSnapshot: (snapshot, ticket) => {
    live = withSnapshot(live, snapshot, ticket);
  },
};

const pin = (userId: string) =>
  create(geo.FriendLocationSchema, {
    userId,
    online: true,
    position: { lat: 35.68, lng: 139.76 },
    recordedAt: timestampFromMs(Date.UTC(2026, 10, 28, 12)),
  });
const geoFrame = (
  event: geo.GeoEvent["event"],
  removalSequence = 0n,
  topic = "",
  locationReadSequence = 0n,
) => ({
  topic,
  body: {
    case: "geo",
    value: create(geo.GeoEventSchema, { event, removalSequence, locationReadSequence }),
  },
});
const socialFrame = (event: social.SocialEvent["event"]) => ({
  topic: "",
  body: { case: "social", value: create(social.SocialEventSchema, { event }) },
});
const there = () => Object.keys(live.friends).sort();

let queryClient: QueryClient;
const told = (frame: Parameters<typeof friendsTold>[2]) =>
  friendsTold(queryClient, positions, frame);
const friendsStale = () => queryClient.getQueryState(mapKeys.friends)?.isInvalidated;

beforeEach(() => {
  live = NO_LOCATIONS;
  queryClient = new QueryClient();
  queryClient.setQueryData(mapKeys.friends, [create(social.FriendSchema, { user: { id: "aoi" } })]);
});

describe("friends on an open map", () => {
  it("shows a friend who starts sharing, and takes off one who is no longer visible", () => {
    told(geoFrame({ case: "location", value: pin("aoi") }));
    expect(there()).toEqual(["aoi"]);
    expect(friendsStale()).toBe(false);

    told({ topic: "", body: { case: "presence", value: { userId: "aoi", online: false } } });
    expect(live.online.aoi).toBe(false);

    told(geoFrame({ case: "locationRemovedUserId", value: "aoi" }, 1n));
    expect(there()).toEqual([]);
    expect(friendsStale()).toBe(true);
  });

  it("leaves off a friend whose pin was read before their removal and arrives after it", () => {
    told(geoFrame({ case: "locationRemovedUserId", value: "aoi" }, 7n));
    told(geoFrame({ case: "location", value: pin("aoi") }, 0n, "", 6n));
    expect(there()).toEqual([]);
  });

  it("shows somebody who just became a friend, and reads who they are", () => {
    told(geoFrame({ case: "location", value: pin("ren") }, 1n));
    expect(there()).toEqual(["ren"]);
    expect(friendsStale()).toBe(true);
  });

  it("reads the friends again when a request is accepted", () => {
    told(socialFrame({ case: "friendRequestAccepted", value: create(social.FriendSchema) }));
    expect(friendsStale()).toBe(true);
  });

  it("leaves a public share's frames to whoever opened it", () => {
    told(geoFrame({ case: "location", value: pin("aoi") }, 0n, "share:1"));
    expect(there()).toEqual([]);
  });
});

describe("snapshots", () => {
  /** A connection that says Welcome, or comes to the front, when told to. */
  function connection() {
    const frames = new Set<(frame: { body: { case?: string } }) => void>();
    const fronts = new Set<() => void>();
    return {
      onFrame: (listener: (frame: { body: { case?: string } }) => void) => {
        frames.add(listener);
        return () => frames.delete(listener);
      },
      onForeground: (listener: () => void) => {
        fronts.add(listener);
        return () => fronts.delete(listener);
      },
      welcome: () => {
        for (const listener of frames) listener({ body: { case: "welcome" } });
      },
      front: () => {
        for (const listener of fronts) listener();
      },
    };
  }

  it("are read at the start, on a Welcome and in front again, until stopped", () => {
    const { welcome, front, ...client } = connection();
    const read = vi.fn((_cancelled: () => boolean) => Promise.reject(new Error("offline")));
    const stop = keepSnapshots(client, read);
    expect(read).toHaveBeenCalledTimes(1);
    welcome();
    front();
    expect(read).toHaveBeenCalledTimes(3);
    expect(read.mock.calls[0]?.[0]()).toBe(false);
    stop();
    welcome();
    front();
    expect(read).toHaveBeenCalledTimes(3);
    expect(read.mock.calls[0]?.[0]()).toBe(true);
  });

  it("do not take off a friend who began to share while one was on its way", async () => {
    let answer: (response: geo.ListFriendLocationsResponse) => void = () => {};
    const client = () => ({
      listFriendLocations: () =>
        new Promise<geo.ListFriendLocationsResponse>((resolve) => {
          answer = resolve;
        }),
    });
    const reading = readPositions(client as never, positions, () => false);
    told(geoFrame({ case: "location", value: pin("aoi") }));
    answer(
      create(geo.ListFriendLocationsResponseSchema, { serverTime: timestampFromMs(Date.now()) }),
    );
    await reading;
    expect(there()).toEqual(["aoi"]);
  });
});
