import type { QueryClient } from "@tanstack/query-core";
import { type geo, type social, toMillis } from "@tokuly/api";
import { type ClientSource, reread } from "../query";
import { noteServerTime } from "../server/clock";
import { friendPinTold } from "./friends";
import { mapKeys } from "./keys";

/** What an app keeps friends' live locations in (its edits are those of `./live.ts`). */
export interface FriendPositions {
  upsert(location: geo.FriendLocation, removalSequence: bigint, readSequence: bigint): void;
  remove(userId: string, removalSequence: bigint): void;
  setOnline(userId: string, online: boolean): void;
  askSnapshot(): number;
  setSnapshot(snapshot: geo.ListFriendLocationsResponse, ticket: number): void;
}

/** A pushed frame (`ServerFrame` of `@tokuly/realtime`). */
export interface MapFrame {
  topic: string;
  body: { case?: string; value?: unknown };
}

/** The bodies that say something about who is on the map. */
type MapBody =
  | { case: "geo"; value: geo.GeoEvent }
  | { case: "social"; value: social.SocialEvent }
  | { case: "presence"; value: { userId: string; online: boolean } };

/** The app's realtime connection, as far as friends' positions need it (`RealtimeClient`). */
export interface MapConnection {
  onForeground(listener: () => void): () => void;
}

/**
 * What a pushed frame does to the friends on the map, the same in every app: one appears or moves,
 * one leaves (unfriended, blocked, banned, hidden), one comes online or goes offline, somebody
 * became a friend, somebody bumped with the viewer, somebody looked at the map. A friend who stops sharing is a pin like any other,
 * which says so; one who freezes keeps the pin they had, and nothing is pushed about it.
 */
export function friendsTold(
  queryClient: QueryClient,
  positions: FriendPositions,
  frame: MapFrame,
): void {
  if (frame.topic) return; // Topic-scoped frames (a public share) belong to whoever subscribed.
  const body = frame.body as MapBody;
  if (body.case === "presence") positions.setOnline(body.value.userId, body.value.online);
  else if (body.case === "geo") {
    const { event, removalSequence, locationReadSequence } = body.value;
    if (event.case === "location") {
      positions.upsert(event.value, removalSequence, locationReadSequence);
      friendPinTold(queryClient, event.value.userId, removalSequence);
    } else if (event.case === "locationRemovedUserId") {
      positions.remove(event.value, removalSequence);
      void reread(queryClient, [mapKeys.friends]);
    }
  } else if (body.case === "social") {
    const { event } = body.value;
    // Their pin, if they have one, is pushed on its own.
    if (event.case === "friendRequestAccepted") void reread(queryClient, [mapKeys.friends]);
    else if (event.case === "bump") void reread(queryClient, [mapKeys.everyBumps]);
    else if (event.case === "mapView") {
      const { viewerCount24h } = event.value;
      queryClient.setQueryData<social.GetMapViewsResponse>(
        mapKeys.mapViews,
        (current) => current && { ...current, viewerCount: viewerCount24h },
      );
      void queryClient.invalidateQueries({ queryKey: mapKeys.mapViews });
    }
  }
}

/**
 * Where every friend is, read into `positions`. Its data only says that this was done: while there is
 * none, somebody without a pin is not known to have none.
 */
export const positionsQuery = (
  client: ClientSource<typeof geo.LocationService>,
  positions: () => FriendPositions,
) => ({
  queryKey: mapKeys.positions,
  queryFn: async ({ signal }: { signal: AbortSignal }) => {
    const store = positions();
    const ticket = store.askSnapshot();
    const response = await client().listFriendLocations({});
    if (!signal.aborted) {
      noteServerTime(toMillis(response.serverTime));
      store.setSnapshot(response, ticket);
    }
    return true;
  },
  staleTime: 60_000,
});

/**
 * Keeps {@link positionsQuery} true while somebody is signed in: it is read again when the app is in
 * front again (pins are pushed only while it is; a Welcome is `rereadOnWelcome`'s). Returns a function
 * for when `positions` is emptied: what was read is forgotten with it.
 */
export function keepPositions(queryClient: QueryClient, connection: MapConnection): () => void {
  const offForeground = connection.onForeground(
    () => void reread(queryClient, [mapKeys.positions]),
  );
  return () => {
    offForeground();
    void queryClient.resetQueries({ queryKey: mapKeys.positions });
  };
}
