import type { QueryClient } from "@tanstack/query-core";
import { geo, toMillis } from "@tokuly/api";
import { type ClientSource, journal, pushAfter, pushTo, rememberGone, wasGone } from "../query";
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

/** Where to: a friend, a place of the directory, or a point. */
export type TripTarget =
  | Extract<NonNullable<geo.Destination["target"]>, { case: "userId" | "placeId" }>
  | { case: "position"; value: { lat: number; lng: number } };

export interface TripDestination {
  target: TripTarget;
  name: string;
}

/** The trips under way the caller sees, theirs and friends'; pushes reach it through `tripTold`. */
export const activeTripsQuery = (client: Trips) => ({
  queryKey: mapKeys.trips,
  queryFn: async ({ signal }: { signal: AbortSignal }): Promise<geo.Trip[]> =>
    (await client().listActiveTrips({}, { signal })).trips,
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
    return trip && ((list) => [...list.filter(({ user }) => user?.id !== trip.user?.id), trip]);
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
