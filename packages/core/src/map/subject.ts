import type { QueryClient, QueryKey } from "@tanstack/query-core";
import { Code, ConnectError, type geo, type social } from "@tokuly/api";
import { type ClientSource, pushAfter } from "../query";
import { readFriends } from "./friends";
import { readGatherings } from "./gatherings";
import { mapKeys } from "./keys";
import { type ActiveSos, readActiveSos, type SosClient } from "./sos";

/**
 * What a link to the map is about: `/map?sos=<id>` (an emergency),
 * `?gathering=<id>`, `?place=<id>`, `?friend=<user id>`, or `?at=<lat>,<lng>`
 * (a point). Both apps read the address here, so a link means the same in each.
 * The plain `/map` is about nothing.
 */
export interface MapSubject {
  kind: (typeof KINDS)[number];
  /** The ID, or the point as the address writes it. */
  id: string;
}

/** The kinds in the order they are looked for: an emergency before everything else. */
const KINDS = ["sos", "gathering", "place", "friend", "at"] as const;

/** What the query of an address no longer says once its subject was taken from it. */
export const NO_SUBJECT: Readonly<Record<MapSubject["kind"], undefined>> = {
  sos: undefined,
  gathering: undefined,
  place: undefined,
  friend: undefined,
  at: undefined,
};

/** The subject in the query of a map address, or `null` for the plain map. */
export function mapSubject(query: Readonly<Record<string, unknown>>): MapSubject | null {
  for (const kind of KINDS) {
    const id = query[kind];
    if (typeof id !== "string" || !id) continue;
    if (kind !== "at" || pointOf(id)) return { kind, id };
  }
  return null;
}

/** `35.68,139.76` as a point on the map; anything else is none. */
function pointOf(at: string): MapPoint | null {
  const [, lat, lng] = /^(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)$/.exec(at) ?? [];
  if (!lat || !lng) return null;
  const point = { lat: Number(lat), lng: Number(lng) };
  return Math.abs(point.lat) <= 90 && Math.abs(point.lng) <= 180 ? point : null;
}

export interface MapPoint {
  lat: number;
  lng: number;
}

/** What the map opens for a subject. */
export type FoundSubject =
  /** A friend; `sos` is the running one the link was about. */
  | { kind: "friend"; userId: string; sos?: geo.Sos }
  /** The viewer's own SOS: the panel that ends it. */
  | { kind: "mySos" }
  | { kind: "gathering"; gathering: geo.Gathering }
  | { kind: "place"; place: geo.Place }
  | { kind: "at"; point: MapPoint };

/** The services a subject is asked of. */
export interface SubjectClients {
  safety(): SosClient;
  locations: ClientSource<typeof geo.LocationService>;
  places: ClientSource<typeof geo.PlaceService>;
  friends: ClientSource<typeof social.FriendService>;
}

/**
 * The subject as the server answers at the moment the link is opened. `null`
 * when it is over, does not exist or is not this account's to see: the server
 * does not tell these apart, and neither do the apps. Without an answer, one the
 * map already shows is still found; otherwise the failure is thrown.
 */
export async function findSubject(
  queryClient: QueryClient,
  clients: SubjectClients,
  { kind, id }: MapSubject,
  viewerId: string | undefined,
): Promise<FoundSubject | null> {
  switch (kind) {
    case "sos": {
      const sos = await ask<ActiveSos, geo.Sos>(
        queryClient,
        mapKeys.sos,
        () => readActiveSos(clients.safety()),
        ({ mine, friends }) => [mine, ...friends].find((entry) => entry?.id === id),
      );
      if (!sos?.user) return null;
      if (sos.user.id === viewerId) return { kind: "mySos" };
      return { kind: "friend", userId: sos.user.id, sos };
    }
    case "friend": {
      const friend = await ask<social.Friend[], social.Friend>(
        queryClient,
        mapKeys.friends,
        () => readFriends(clients.friends),
        (friends) => friends.find(({ user }) => user?.id === id),
      );
      return friend ? { kind, userId: id } : null;
    }
    case "gathering": {
      const gathering = await ask<geo.Gathering[], geo.Gathering>(
        queryClient,
        mapKeys.gatherings,
        () => readGatherings(clients.locations),
        (gatherings) => gatherings.find((entry) => entry.id === id),
      );
      return gathering ? { kind, gathering } : null;
    }
    case "place": {
      try {
        const { place } = await clients.places().getPlace({ placeId: id });
        return place?.center ? { kind, place } : null;
      } catch (error) {
        if (error instanceof ConnectError && NOT_THERE.has(error.code)) return null;
        throw error;
      }
    }
    case "at": {
      const point = pointOf(id);
      return point && { kind, point };
    }
  }
}

/** A refused ID is one that names nothing. */
const NOT_THERE: ReadonlySet<Code> = new Set([
  Code.NotFound,
  Code.PermissionDenied,
  Code.InvalidArgument,
]);

/**
 * Looks for a subject in a list the map holds, read anew. It is a request of its
 * own, because the query's may be cancelled by a reread at any moment (a
 * connection that comes up); what it answers is what the map shows from then on.
 */
async function ask<T, S>(
  queryClient: QueryClient,
  key: QueryKey,
  read: () => Promise<T>,
  among: (list: T) => S | undefined,
): Promise<S | undefined> {
  let answer: T | undefined;
  try {
    await pushAfter<T>(queryClient, key, async () => {
      const list = await read();
      answer = list;
      // On a cold start the map has not read it yet: what opens is there at once.
      if (queryClient.getQueryData(key) === undefined) queryClient.setQueryData(key, list);
      return () => list as NonNullable<T>;
    });
  } catch (error) {
    const held = queryClient.getQueryData<T>(key);
    const shown = held === undefined ? undefined : among(held);
    if (shown) return shown;
    throw error;
  }
  return answer === undefined ? undefined : among(answer);
}
