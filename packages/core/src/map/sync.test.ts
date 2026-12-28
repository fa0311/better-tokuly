import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClient, QueryObserver } from "@tanstack/query-core";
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
import { type FriendPositions, friendsTold, keepPositions, positionsQuery } from "./sync";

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

describe("where friends are", () => {
  const NOBODY = create(geo.ListFriendLocationsResponseSchema, {
    serverTime: timestampFromMs(Date.now()),
  });
  const withAoi = create(geo.ListFriendLocationsResponseSchema, {
    locations: [pin("aoi")],
    serverTime: timestampFromMs(Date.now()),
  });

  /** The query on a screen, its server, and the app coming to the front when told to. */
  function shown(answer: () => Promise<geo.ListFriendLocationsResponse>) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const listFriendLocations = vi.fn(answer);
    const query = positionsQuery(
      () => ({ listFriendLocations }) as never,
      () => positions,
    );
    const observer = new QueryObserver(client, query);
    const leave = observer.subscribe(() => {});
    const fronts = new Set<() => void>();
    const stop = keepPositions(client, {
      onForeground: (listener) => {
        fronts.add(listener);
        return () => fronts.delete(listener);
      },
    });
    return {
      listFriendLocations,
      state: () => observer.getCurrentResult(),
      known: () => client.getQueryData(mapKeys.positions),
      front: () => {
        for (const listener of fronts) listener();
      },
      leave,
      stop,
    };
  }

  it("says that its read failed, and another try brings them", async () => {
    let down = true;
    const read = shown(() =>
      down ? Promise.reject(new Error("offline")) : Promise.resolve(withAoi),
    );
    await vi.waitFor(() => expect(read.state().isLoadingError).toBe(true));
    expect(there()).toEqual([]);
    down = false;
    await read.state().refetch();
    expect(read.state().isSuccess).toBe(true);
    expect(there()).toEqual(["aoi"]);
    read.leave();
  });

  it("is read again in front, until stopped, and forgotten with the pins", async () => {
    const read = shown(() => Promise.resolve(NOBODY));
    await vi.waitFor(() => expect(read.state().isSuccess).toBe(true));
    read.front();
    expect(read.listFriendLocations).toHaveBeenCalledTimes(2);
    await vi.waitFor(() => expect(read.state().isFetching).toBe(false));
    read.leave();
    read.stop();
    read.front();
    expect(read.known()).toBeUndefined();
    expect(read.listFriendLocations).toHaveBeenCalledTimes(2);
  });

  it("does not take off a friend who began to share while it was on its way", async () => {
    let answer: (response: geo.ListFriendLocationsResponse) => void = () => {};
    const read = shown(
      () =>
        new Promise((resolve) => {
          answer = resolve;
        }),
    );
    told(geoFrame({ case: "location", value: pin("aoi") }));
    answer(NOBODY);
    await vi.waitFor(() => expect(read.state().isSuccess).toBe(true));
    expect(there()).toEqual(["aoi"]);
    read.leave();
  });
});
