import type { QueryClient } from "@tanstack/query-core";
import { geo, toMillis } from "@tokuly/api";
import {
  type ClientSource,
  journal,
  pushAfter,
  pushTo,
  pushToAll,
  rememberGone,
  wasGone,
} from "../query";
import { mapKeys } from "./keys";

/** Trips ("on my way"), the same in both apps: whose are under way, starting and ending one, its arrival in words. */

type Trips = ClientSource<typeof geo.TripService>;

/** The ways to go, in their one order; `key` is the word's, under `map:travel`. */
export const TRAVEL_MODES = [
  { mode: geo.TravelMode.WALK, key: "walk" },
  { mode: geo.TravelMode.BICYCLE, key: "bicycle" },
  { mode: geo.TravelMode.DRIVE, key: "drive" },
  { mode: geo.TravelMode.TRANSIT, key: "transit" },
] as const;

/** Where to: a friend, a place of the directory, a plan the viewer is in, or a point. */
export type TripTarget =
  | Extract<NonNullable<geo.Destination["target"]>, { case: "userId" | "placeId" | "planId" }>
  | { case: "position"; value: { lat: number; lng: number } };

export interface TripDestination {
  target: TripTarget;
  name: string;
}

/** Where a thing with a place leads: a plan as itself (its friends see the trip), a place of the directory, else the point. */
export const wayTo = (to: {
  planId?: string;
  placeId?: string;
  lat: number;
  lng: number;
  name: string;
}): TripDestination => ({
  name: to.name,
  target: to.planId
    ? { case: "planId", value: to.planId }
    : to.placeId
      ? { case: "placeId", value: to.placeId }
      : { case: "position", value: { lat: to.lat, lng: to.lng } },
});

/** The trips under way the caller sees, theirs and friends'; pushes reach it through `tripTold`. */
export const activeTripsQuery = (client: Trips) => ({
  queryKey: mapKeys.trips,
  queryFn: async ({ signal }: { signal: AbortSignal }): Promise<geo.Trip[]> =>
    (await client().listActiveTrips({}, { signal })).trips,
  staleTime: 60_000,
  persister: journal,
});

/**
 * Who is on their way to a plan or got there today, as far as the viewer sees them: one trip a person.
 * Who is not in it says nothing. Pushes reach it as they reach the trips under way.
 */
export const planTripsQuery = (client: Trips, planId: string) => ({
  queryKey: mapKeys.planTrips(planId),
  queryFn: async ({ signal }: { signal: AbortSignal }): Promise<geo.Trip[]> =>
    (await client().listPlanTrips({ planId }, { signal })).trips,
  staleTime: 60_000,
  persister: journal,
});

/** How far it is to a friend and how long it takes, one way of going at a time. */
export const directionsQuery = (client: Trips, userId: string, mode: geo.TravelMode) => ({
  queryKey: mapKeys.directions(userId, mode),
  queryFn: ({ signal }: { signal: AbortSignal }) =>
    client().getDirections(
      { destination: { target: { case: "userId", value: userId } }, mode },
      { signal },
    ),
  staleTime: 60_000,
  retry: false,
});

/**
 * A trip as it was told: on the list while under way, off it once over, which is for good. One that a
 * later revision gave otherwise, or that is over by then, was only late
 * (`docs/domains/realtime.md#client-contract`, rule 4).
 */
export function tripTold(queryClient: QueryClient, trip: geo.Trip): void {
  const { id, revision } = trip;
  planTripTold(queryClient, trip);
  if (trip.status !== geo.TripStatus.ACTIVE) {
    rememberGone(queryClient, id, revision);
    pushTo<geo.Trip[]>(queryClient, mapKeys.trips, (list) => list.filter((held) => held.id !== id));
    return;
  }
  if (wasGone(queryClient, id, revision)) return;
  pushTo<geo.Trip[]>(queryClient, mapKeys.trips, (list) => {
    const held = list.find((entry) => entry.id === id);
    if (!held) return [...list, trip];
    if (held.revision > revision) return list;
    return list.map((entry) => (entry === held ? trip : entry));
  });
}

/** The trip in its plan's list, where one that arrived stays; a person's later trip there replaces the one before. */
function planTripTold(queryClient: QueryClient, trip: geo.Trip): void {
  const { id, revision, status, user } = trip;
  const target = trip.destination?.target;
  if (target?.case !== "planId" || wasGone(queryClient, id, revision)) return;
  const over = status === geo.TripStatus.CANCELLED;
  pushTo<geo.Trip[]>(queryClient, mapKeys.planTrips(target.value), (list) => {
    if (over) return list.filter((held) => held.id !== id);
    const held = list.find((entry) => entry.user?.id === user?.id);
    if (!held) return [...list, trip];
    const later =
      held.id === id
        ? held.revision > revision
        : toMillis(held.startedAt) > toMillis(trip.startedAt);
    return later ? list : list.map((entry) => (entry === held ? trip : entry));
  });
}

/** A trip the viewer saw is not theirs to see any more: off every list, for good. */
export function tripGone(
  queryClient: QueryClient,
  { tripId, revision }: Pick<geo.TripGone, "tripId" | "revision">,
): void {
  rememberGone(queryClient, tripId, revision);
  const without = (list: geo.Trip[]) => list.filter(({ id }) => id !== tripId);
  pushTo<geo.Trip[]>(queryClient, mapKeys.trips, without);
  pushToAll<geo.Trip[]>(queryClient, mapKeys.plansTrips, without);
}

/** What a pushed `GeoEvent` says of a trip. Twice is the same as once. */
export function tripPushed(queryClient: QueryClient, { event }: geo.GeoEvent): void {
  if (event.case === "tripUpdated") tripTold(queryClient, event.value);
  else if (event.case === "tripGone") tripGone(queryClient, event.value);
}

/**
 * Sets off. The new trip replaces the caller's last one; what was pushed
 * meanwhile (it ended already) comes after it.
 */
export async function startTrip(
  queryClient: QueryClient,
  client: Trips,
  { to, mode, notify }: { to: TripDestination; mode: geo.TravelMode; notify: boolean },
): Promise<void> {
  await pushAfter<geo.Trip[]>(queryClient, mapKeys.trips, async () => {
    const { trip } = await client().startTrip({ destination: to, mode, notifyOnArrival: notify });
    if (!trip) return;
    planTripTold(queryClient, trip);
    return (list) => [...list.filter(({ user }) => user?.id !== trip.user?.id), trip];
  });
}

/** Ends the caller's trip: off the list, and off a read of it in flight when that lands. */
export async function endTrip(
  queryClient: QueryClient,
  client: Trips,
  trip: geo.Trip,
): Promise<void> {
  const { trip: ended } = await client().endTrip({ tripId: trip.id });
  tripTold(queryClient, ended ?? { ...trip, status: geo.TripStatus.CANCELLED });
}

/** Whether this trip goes there. */
export function isTripTo(trip: geo.Trip, to: TripTarget): boolean {
  const target = trip.destination?.target;
  if (target?.case === "position" && to.case === "position")
    return target.value.lat === to.value.lat && target.value.lng === to.value.lng;
  return target?.case === to.case && target?.value === to.value;
}

/** The viewer's own trips, their friends', and those that concern the viewer: their own, and to them. */
export function tripsOf(
  trips: readonly geo.Trip[] | undefined,
  viewerId: string | undefined,
): { mine: geo.Trip[]; others: geo.Trip[]; concerning: geo.Trip[] } {
  const all = trips ?? [];
  const isMine = (trip: geo.Trip) => trip.user?.id === viewerId;
  return {
    mine: all.filter(isMine),
    others: all.filter((trip) => !isMine(trip)),
    concerning: all.filter(({ user, destination }) => {
      const target = destination?.target;
      return user?.id === viewerId || (target?.case === "userId" && target.value === viewerId);
    }),
  };
}

/** When a trip arrives: at what time, and how long that is from `now` as a key of `map:trips`; `null` before the server knows. */
export function tripArrival(
  trip: Pick<geo.Trip, "eta">,
  now: number,
): { at: number; left: { key: string; count?: number; hours?: number; minutes?: number } } | null {
  const at = toMillis(trip.eta);
  if (!at) return null;
  const minutes = Math.max(0, Math.round((at - now) / 60_000));
  if (minutes < 1) return { at, left: { key: "trips.almost" } };
  if (minutes < 60) return { at, left: { key: "trips.minutesLeft", count: minutes } };
  return {
    at,
    left: { key: "trips.hoursLeft", hours: Math.floor(minutes / 60), minutes: minutes % 60 },
  };
}

/** Someone's trip in a plan's list, in one word: there already, how long it takes, or only that they are on their way. */
export function planTripWord(
  trip: Pick<geo.Trip, "status" | "eta">,
  now: number,
): { key: string; count?: number; hours?: number; minutes?: number } {
  if (trip.status === geo.TripStatus.ARRIVED) return { key: "trips.there" };
  return tripArrival(trip, now)?.left ?? { key: "trips.underWay" };
}

/** Where a trip may lead: places and addresses by their name, those around `near` first. */
export const tripPlacesQuery = (
  client: ClientSource<typeof geo.PlaceService>,
  query: string,
  near: { lat: number; lng: number } | null,
) => ({
  queryKey: ["geo", "placeSearch", query, near?.lat.toFixed(2) ?? "", near?.lng.toFixed(2) ?? ""],
  queryFn: async ({ signal }: { signal: AbortSignal }) =>
    (
      await client().searchPlaces(
        { query, near: near ? { lat: near.lat, lng: near.lng } : undefined, limit: 8 },
        { signal },
      )
    ).results,
  enabled: query.length > 0,
  staleTime: 60_000,
});

/** What was found, as a destination. */
export const tripTo = ({ place, position, name }: geo.PlaceSearchResult): TripDestination =>
  place
    ? { target: { case: "placeId", value: place.id }, name: place.name }
    : {
        target: {
          case: "position",
          value: { lat: position?.lat ?? 0, lng: position?.lng ?? 0 },
        },
        name,
      };
