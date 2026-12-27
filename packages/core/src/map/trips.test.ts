import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClient } from "@tanstack/query-core";
import { create, geo } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { mapKeys } from "./keys";
import { geoEventTold } from "./news";
import {
  activeTripsQuery,
  endTrip,
  isTripTo,
  planTripsQuery,
  planTripWord,
  startTrip,
  type TripTarget,
  tripArrival,
  tripGone,
  tripsOf,
  tripTo,
  tripTold,
  wayTo,
} from "./trips";

const trip = (
  id: string,
  userId: string,
  target: TripTarget = { case: "placeId", value: "p" },
  status = geo.TripStatus.ACTIVE,
  revision = 0,
) =>
  create(geo.TripSchema, {
    id,
    user: { id: userId },
    status,
    destination: { target },
    revision: BigInt(revision),
  });
const held = (queryClient: QueryClient) =>
  queryClient.getQueryData<geo.Trip[]>(mapKeys.trips)?.map(({ id }) => id);
const reading = (queryClient: QueryClient, trips: geo.Trip[]) =>
  queryClient.fetchQuery(
    activeTripsQuery(
      () =>
        ({
          listActiveTrips: async () => create(geo.ListActiveTripsResponseSchema, { trips }),
        }) as never,
    ),
  );

describe("trips under way", () => {
  it("follows what is pushed: one starts, moves on and arrives", async () => {
    const queryClient = new QueryClient();
    await reading(queryClient, [trip("a", "aoi")]);
    tripTold(queryClient, trip("b", "ren"));
    tripTold(queryClient, trip("b", "ren"));
    expect(held(queryClient)).toEqual(["a", "b"]);
    tripTold(queryClient, trip("a", "aoi", undefined, geo.TripStatus.ARRIVED));
    expect(held(queryClient)).toEqual(["b"]);
  });

  it("has one trip of mine: a new one replaces the last", async () => {
    const queryClient = new QueryClient();
    await reading(queryClient, [trip("old", "me"), trip("a", "aoi")]);
    const start = vi.fn(async (_request: unknown) =>
      create(geo.StartTripResponseSchema, { trip: trip("new", "me") }),
    );
    const to = { target: { case: "userId", value: "aoi" }, name: "あおい" } as const;
    await startTrip(queryClient, () => ({ startTrip: start }) as never, {
      to,
      mode: geo.TravelMode.WALK,
      notify: true,
    });
    expect(start).toHaveBeenCalledWith({
      destination: to,
      mode: geo.TravelMode.WALK,
      notifyOnArrival: true,
    });
    expect(held(queryClient)).toEqual(["a", "new"]);
  });

  it("takes mine off the list when it is ended, and leaves it there when that is refused", async () => {
    const queryClient = new QueryClient();
    const mine = trip("mine", "me");
    await reading(queryClient, [mine]);
    const refuse = async () => Promise.reject(new Error("offline"));
    await expect(
      endTrip(queryClient, () => ({ endTrip: refuse }) as never, mine),
    ).rejects.toThrow();
    expect(held(queryClient)).toEqual(["mine"]);
    const end = async () => create(geo.EndTripResponseSchema);
    await endTrip(queryClient, () => ({ endTrip: end }) as never, mine);
    expect(held(queryClient)).toEqual([]);
  });

  it("concern me when they are mine or lead to me", () => {
    const mine = trip("mine", "me");
    const coming = trip("coming", "aoi", { case: "userId", value: "me" });
    const other = trip("other", "ren", { case: "userId", value: "aoi" });
    const { concerning, mine: own, others } = tripsOf([mine, coming, other], "me");
    expect(own).toEqual([mine]);
    expect(others).toEqual([coming, other]);
    expect(concerning).toEqual([mine, coming]);
    expect(tripsOf(undefined, "me").concerning).toEqual([]);
  });
});

describe("two changes of a trip whose pushes cross", () => {
  const { ACTIVE, ARRIVED } = geo.TripStatus;
  const at = (revision: number, status = ACTIVE, meters = 0) => ({
    ...trip("a", "aoi", undefined, status, revision),
    distanceRemainingMeters: meters,
  });

  it("do not bring it back after its end", async () => {
    const queryClient = new QueryClient();
    await reading(queryClient, [at(1), trip("b", "ren")]);
    tripTold(queryClient, at(3, ARRIVED));
    tripTold(queryClient, at(2));
    expect(held(queryClient)).toEqual(["b"]);
  });

  it("do not show it to an app that heard of its end only", async () => {
    const queryClient = new QueryClient();
    await reading(queryClient, []);
    tripTold(queryClient, at(3, ARRIVED));
    tripTold(queryClient, at(2));
    expect(held(queryClient)).toEqual([]);
  });

  it("leave the arrival of the later one, in its place", async () => {
    const queryClient = new QueryClient();
    await reading(queryClient, [at(1, ACTIVE, 900), trip("b", "ren")]);
    tripTold(queryClient, at(3, ACTIVE, 300));
    tripTold(queryClient, at(2, ACTIVE, 600));
    const trips = queryClient.getQueryData<geo.Trip[]>(mapKeys.trips);
    expect(trips?.map(({ id, distanceRemainingMeters }) => [id, distanceRemainingMeters])).toEqual([
      ["a", 300],
      ["b", 0],
    ]);
  });
});

describe("who is on their way to a plan", () => {
  const { ACTIVE, ARRIVED, CANCELLED } = geo.TripStatus;
  const to = { case: "planId", value: "karaoke" } as const;
  const there = (queryClient: QueryClient) =>
    queryClient.getQueryData<geo.Trip[]>(mapKeys.planTrips("karaoke"))?.map(({ id }) => id);
  const opened = async (trips: geo.Trip[]) => {
    const queryClient = new QueryClient();
    const listPlanTrips = async () => create(geo.ListPlanTripsResponseSchema, { trips });
    await queryClient.fetchQuery(planTripsQuery(() => ({ listPlanTrips }) as never, "karaoke"));
    await reading(queryClient, trips);
    return queryClient;
  };

  it("follows what is pushed, and keeps who arrived", async () => {
    const queryClient = await opened([trip("a", "aoi", to, ACTIVE, 1)]);
    tripTold(queryClient, trip("b", "ren", to, ACTIVE, 1));
    tripTold(queryClient, trip("c", "yui", { ...to, value: "sea" }, ACTIVE, 1));
    tripTold(queryClient, trip("a", "aoi", to, ARRIVED, 3));
    tripTold(queryClient, trip("a", "aoi", to, ACTIVE, 2));
    expect(there(queryClient)).toEqual(["a", "b"]);
    const [aoi] = queryClient.getQueryData<geo.Trip[]>(mapKeys.planTrips("karaoke")) ?? [];
    expect(aoi?.status).toBe(ARRIVED);
    tripTold(queryClient, trip("b", "ren", to, CANCELLED, 2));
    tripTold(queryClient, trip("b", "ren", to, ACTIVE, 1));
    expect(there(queryClient)).toEqual(["a"]);
  });

  it("has a person once: the trip they started last", async () => {
    const started = (id: string, at: number, status = ACTIVE, revision = 1) => ({
      ...trip(id, "aoi", to, status, revision),
      startedAt: timestampFromMs(at),
    });
    const queryClient = await opened([started("first", 1_000)]);
    tripTold(queryClient, started("second", 2_000));
    tripTold(queryClient, started("first", 1_000, ARRIVED, 2));
    expect(there(queryClient)).toEqual(["second"]);
  });

  it("loses, everywhere and for good, a trip that is not the viewer's to see any more", async () => {
    const queryClient = await opened([trip("a", "aoi", to, ACTIVE, 1)]);
    const event = create(geo.GeoEventSchema, {
      event: { case: "tripGone", value: { tripId: "a", revision: 3n } },
    });
    const words = { t: (key: string) => key, nameOf: () => "" };
    expect(geoEventTold(queryClient, event, "me", words)).toBeUndefined();
    tripTold(queryClient, trip("a", "aoi", to, ACTIVE, 2));
    expect(there(queryClient)).toEqual([]);
    expect(held(queryClient)).toEqual([]);
    // They joined it again.
    tripTold(queryClient, trip("a", "aoi", to, ACTIVE, 4));
    expect(there(queryClient)).toEqual(["a"]);
  });

  it("ends without a trip that is gone, whichever of its last arrival time and that comes first", async () => {
    // "Gone" raises nothing: both carry the revision of the last arrival time.
    const last = trip("a", "aoi", to, ACTIVE, 2);
    const gone = { tripId: "a", revision: 2n };
    for (const order of [
      [() => last, () => gone],
      [() => gone, () => last],
    ]) {
      const queryClient = await opened([trip("a", "aoi", to, ACTIVE, 1)]);
      for (const next of order) {
        const told = next();
        if ("tripId" in told) tripGone(queryClient, told);
        else tripTold(queryClient, told);
      }
      expect(there(queryClient)).toEqual([]);
      expect(held(queryClient)).toEqual([]);
    }
  });

  it("does not get it back from the read after a reconnect that was answered before it was gone", async () => {
    const seen = trip("a", "aoi", to, ACTIVE, 2);
    const queryClient = await opened([seen]);
    let answer = (_trips: geo.Trip[]) => {};
    const trips = new Promise<geo.Trip[]>((resolve) => {
      answer = resolve;
    });
    const client = () =>
      ({
        listPlanTrips: async () => create(geo.ListPlanTripsResponseSchema, { trips: await trips }),
        listActiveTrips: async () =>
          create(geo.ListActiveTripsResponseSchema, { trips: await trips }),
      }) as never;
    const reads = [
      queryClient.fetchQuery({ ...planTripsQuery(client, "karaoke"), staleTime: 0 }),
      queryClient.fetchQuery({ ...activeTripsQuery(client), staleTime: 0 }),
    ];
    tripGone(queryClient, { tripId: "a", revision: 2n });
    answer([seen]);
    await Promise.all(reads);
    expect(there(queryClient)).toEqual([]);
    expect(held(queryClient)).toEqual([]);
  });

  it("has who is there again when a later read gives them, though nothing about the trip changed", async () => {
    const arrived = trip("a", "aoi", to, ARRIVED, 3);
    const queryClient = await opened([arrived]);
    tripGone(queryClient, { tripId: "a", revision: 3n });
    expect(there(queryClient)).toEqual([]);
    const listPlanTrips = async () => create(geo.ListPlanTripsResponseSchema, { trips: [arrived] });
    await queryClient.fetchQuery({
      ...planTripsQuery(() => ({ listPlanTrips }) as never, "karaoke"),
      staleTime: 0,
    });
    expect(there(queryClient)).toEqual(["a"]);
  });

  it("has me from the moment I set off", async () => {
    const queryClient = await opened([]);
    const start = async () =>
      create(geo.StartTripResponseSchema, { trip: trip("mine", "me", to, ACTIVE, 1) });
    await startTrip(queryClient, () => ({ startTrip: start }) as never, {
      to: { target: to, name: "カラオケ" },
      mode: geo.TravelMode.WALK,
      notify: true,
    });
    expect(there(queryClient)).toEqual(["mine"]);
    expect(held(queryClient)).toEqual(["mine"]);
  });

  it("says when, that they are there, or only that they are coming", () => {
    const eta = timestampFromMs(480_000);
    expect(planTripWord({ status: ACTIVE, eta }, 0)).toEqual({
      key: "trips.minutesLeft",
      count: 8,
    });
    expect(planTripWord({ status: ACTIVE, eta: undefined }, 0)).toEqual({ key: "trips.underWay" });
    expect(planTripWord({ status: ARRIVED, eta }, 0)).toEqual({ key: "trips.there" });
  });
});

describe("where a trip goes", () => {
  it("is the same friend, place or point", () => {
    const point: TripTarget = { case: "position", value: { lat: 35, lng: 139 } };
    expect(
      isTripTo(trip("a", "me", point), { case: "position", value: { lat: 35, lng: 139 } }),
    ).toBe(true);
    expect(
      isTripTo(trip("a", "me", point), { case: "position", value: { lat: 35, lng: 140 } }),
    ).toBe(false);
    expect(isTripTo(trip("a", "me"), { case: "placeId", value: "p" })).toBe(true);
    expect(isTripTo(trip("a", "me"), { case: "userId", value: "p" })).toBe(false);
  });

  it("is the plan before its place, and the place before its point", () => {
    const at = { lat: 35, lng: 139, name: "カラオケ" };
    expect(wayTo({ ...at, planId: "k", placeId: "p" }).target).toEqual({
      case: "planId",
      value: "k",
    });
    expect(wayTo({ ...at, placeId: "p" }).target).toEqual({ case: "placeId", value: "p" });
    expect(wayTo(at)).toEqual({
      name: "カラオケ",
      target: { case: "position", value: { lat: 35, lng: 139 } },
    });
  });

  it("is the place that was found, else its point", () => {
    const found = create(geo.PlaceSearchResultSchema, {
      name: "駅前",
      position: { lat: 35, lng: 139 },
    });
    expect(tripTo(found)).toEqual({
      name: "駅前",
      target: { case: "position", value: { lat: 35, lng: 139 } },
    });
    const place = create(geo.PlaceSchema, { id: "p", name: "カフェ" });
    expect(tripTo({ ...found, place })).toEqual({
      name: "カフェ",
      target: { case: "placeId", value: "p" },
    });
  });
});

it("says how long until the arrival", () => {
  const left = (minutes: number) =>
    tripArrival({ eta: timestampFromMs(1_000_000 + minutes * 60_000) }, 1_000_000)?.left;
  expect(tripArrival({ eta: undefined }, 0)).toBeNull();
  expect(left(-3)).toEqual({ key: "trips.almost" });
  expect(left(8)).toEqual({ key: "trips.minutesLeft", count: 8 });
  expect(left(135)).toEqual({ key: "trips.hoursLeft", hours: 2, minutes: 15 });
});
