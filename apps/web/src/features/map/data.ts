import { type QueryClient, useQuery, useQueryClient } from "@tanstack/react-query";
import { chat, type common, geo, social, toMillis } from "@tokuly/api";
import {
  activeSosQuery,
  activeTripsQuery,
  friendPinTold,
  gatheringsQuery,
  geoEventTold,
  liveSharesQuery,
  type MapWords,
  mapFriendsQuery,
  mapKeys,
  nextGhostEnd,
  placeAlertsQuery,
} from "@tokuly/core/map";
import { reread, rereadOnWelcome } from "@tokuly/core/query";
import { noteServerTime, serverNow } from "@tokuly/core/server/clock";
import { useEffect } from "react";
import { toast } from "sonner";
import { nameOf } from "#/components/identity";
import { api } from "#/lib/api";
import i18n from "#/lib/i18n";
import { realtime } from "#/lib/realtime";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import { emitEffect } from "./effects";

export { useNow } from "./clock";

export const locationClient = () => api().service(geo.LocationService);
export const tripClient = () => api().service(geo.TripService);
export const safetyClient = () => api().service(geo.SafetyService);
export const placeClient = () => api().service(geo.PlaceService);
export const friendClient = () => api().service(social.FriendService);
export const conversationClient = () => api().service(chat.ConversationService);
export const interactionClient = () => api().service(social.InteractionService);

// The map's keys live in `@tokuly/core/map`; the folder reads them from here.
export { mapKeys };

export type FriendUser = common.UserSummary;

const t = (key: string, options?: Record<string, unknown>) =>
  i18n.t(key, { ns: "map", ...options });

const friendsQuery = mapFriendsQuery(friendClient);

/** Whether the friends have been read: before that, nobody is not the same as no friends. */
export const useFriendsKnown = (): boolean => useQuery(friendsQuery).isSuccess;

/** The caller's friends by user ID (empty until they are read: see `useFriendsKnown`). */
export function useFriendsById(): Record<string, social.Friend> {
  const { data } = useQuery(friendsQuery);
  const byId: Record<string, social.Friend> = {};
  for (const friend of data ?? []) {
    if (friend.user) byId[friend.user.id] = friend;
  }
  return byId;
}

/** What a friend is called here: the nickname I gave them, else their display name. */
export function friendName(
  friend: social.Friend | undefined,
  user: common.UserSummary | undefined,
): string {
  return friend?.nickname || nameOf({ user });
}

export const useGhostSettings = (enabled = true) =>
  useQuery({
    enabled,
    queryKey: mapKeys.ghost,
    queryFn: () => locationClient().getGhostSettings({}),
    staleTime: 60_000,
  });

export const useGatherings = () => useQuery(gatheringsQuery(locationClient));

export const useActiveTrips = () => useQuery(activeTripsQuery(tripClient));

export const useActiveSos = () => useQuery(activeSosQuery(safetyClient));

export const usePlaceAlerts = () => useQuery(placeAlertsQuery(safetyClient));

export const useLiveShares = () => useQuery(liveSharesQuery(locationClient));

export const useMapViews = () =>
  useQuery({
    queryKey: mapKeys.mapViews,
    queryFn: () => interactionClient().getMapViews({}),
    staleTime: 60_000,
  });

/** What core needs to put the map's things into words. */
export const words: MapWords = { t, nameOf: (user) => nameOf({ user }) };

/** Brings the map's cached queries in line with a pushed `GeoEvent`, and says what is worth saying. */
export function applyGeoEvent(
  queryClient: QueryClient,
  event: geo.GeoEvent,
  myId: string | undefined,
): void {
  const news = geoEventTold(queryClient, event, myId, words);
  if (!news) return;
  if (news.tone === "success") toast.success(news.text);
  else if (news.tone === "alarm") toast.error(news.text, { duration: 15_000 });
  else toast(news.text, { icon: news.icon });
  if (event.event.case === "tripUpdated") emitEffect({ kind: "celebrate", at: news.arrivedAt });
}

function applySocialEvent(
  queryClient: QueryClient,
  event: social.SocialEvent["event"],
  myId: string | undefined,
): void {
  switch (event.case) {
    case "mapReaction":
      emitEffect({ kind: "reaction", reaction: event.value, direction: "incoming" });
      break;
    case "knock":
      if (event.value.from)
        emitEffect({
          kind: "knock",
          from: event.value.from,
          count: Math.max(1, event.value.count),
        });
      break;
    case "buzz":
      if (event.value.from) emitEffect({ kind: "buzz", from: event.value.from });
      break;
    case "bump": {
      const other = event.value.participants.find((participant) => participant.id !== myId);
      if (other)
        emitEffect({
          kind: "bump",
          id: event.value.id,
          with: other,
          pairCount: event.value.pairCount,
          placeName: event.value.placeName,
        });
      void queryClient.invalidateQueries({ queryKey: ["social", "bumps"] });
      break;
    }
    case "mapView":
      queryClient.setQueryData<social.GetMapViewsResponse>(mapKeys.mapViews, (current) =>
        current ? { ...current, viewerCount: event.value.viewerCount24h } : current,
      );
      void queryClient.invalidateQueries({ queryKey: mapKeys.mapViews });
      break;
    case "friendRequestAccepted":
      void queryClient.invalidateQueries({ queryKey: mapKeys.friends });
      break;
    default:
      break;
  }
}

/** Reads where every friend is into the store, unless whoever asked is gone by then. */
async function readPositions(cancelled: () => boolean): Promise<true> {
  const ticket = useLocations.getState().askSnapshot();
  const response = await locationClient().listFriendLocations({});
  if (!cancelled()) {
    noteServerTime(toMillis(response.serverTime));
    useLocations.getState().setSnapshot(response, ticket);
  }
  return true;
}

/**
 * Where friends are, for a screen without the map that offers the way to one: read once for all who
 * ask, then kept current by the pushes every page takes (`useFriendPositionsHousekeeping`).
 */
export const useFriendPositions = (enabled: boolean) =>
  useQuery({
    enabled,
    queryKey: mapKeys.positions,
    queryFn: ({ signal }) => readPositions(() => signal.aborted),
    staleTime: 60_000,
  });

/**
 * Keeps everything the map shows in step with the server: one snapshot when
 * the connection (re)establishes, then the events pushed over the realtime
 * connection — pins, gatherings, trips, alerts, SOS, and the things friends
 * throw at each other.
 */
export function useMapSync(): void {
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  useEffect(() => {
    const client = realtime();
    let cancelled = false;

    // The live stream still delivers updates where this fails; the next reconnect retries.
    const loadSnapshot = () => readPositions(() => cancelled).catch(() => {});

    const offFrame = client.onFrame((frame) => {
      if (frame.topic) return; // Topic-scoped frames (a public share) belong to whoever subscribed.
      if (frame.body.case === "geo") applyGeoEvent(queryClient, frame.body.value, myId);
      else if (frame.body.case === "social")
        applySocialEvent(queryClient, frame.body.value.event, myId);
      else if (frame.body.case === "presence")
        useLocations.getState().setOnline(frame.body.value.userId, frame.body.value.online);
      // Anything missed while disconnected is covered by a fresh look.
      else if (frame.body.case === "welcome") void loadSnapshot();
    });
    // Pushed before the connection was up, or while it was down: an SOS must not wait for a refetch.
    const offWelcome = rereadOnWelcome(queryClient, client, [
      mapKeys.ghost,
      mapKeys.gatherings,
      mapKeys.trips,
      mapKeys.sos,
      mapKeys.alerts,
    ]);
    // Friends' pins are pushed only while the app is in front: back, look again.
    const offForeground = client.onForeground(() => void loadSnapshot());
    client.start();
    void loadSnapshot();
    return () => {
      cancelled = true;
      offFrame();
      offWelcome();
      offForeground();
    };
  }, [queryClient, myId]);
}

/**
 * Runs on every page while someone is signed in, so that a position never
 * stays in memory longer than its reason for being there:
 * - someone who stops being visible to me (unfriended, blocked, banned)
 *   leaves the store at once, whatever page is open (an ended friendship:
 *   `./forget-user.ts`);
 * - the store is emptied when the account signs out or another one signs in,
 *   so the next account never sees the previous one's friends.
 * It also takes the pushes of where friends are, and keeps the server clock in step from the connection's welcome frame.
 */
export function useFriendPositionsHousekeeping(): void {
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  useEffect(() => {
    const client = realtime();
    const forget = (userId: string, removalSequence: bigint) => {
      useLocations.getState().remove(userId, removalSequence);
      void reread(queryClient, [mapKeys.friends]);
    };
    const offFrame = client.onFrame((frame) => {
      if (frame.topic) return;
      if (frame.body.case === "geo") {
        const { event, removalSequence } = frame.body.value;
        if (event.case === "location") {
          useLocations.getState().upsert(event.value, removalSequence);
          friendPinTold(queryClient, event.value.userId, removalSequence);
        } else if (event.case === "locationRemovedUserId") forget(event.value, removalSequence);
      }
    });
    const offWelcome = rereadOnWelcome(queryClient, client, [mapKeys.positions]);
    client.start();
    return () => {
      offFrame();
      offWelcome();
      useLocations.getState().clear();
    };
  }, [queryClient, myId]);
}

/**
 * Asks the server for the ghost settings again the moment a timed rule ends
 * (by the server's clock), so the indicator and the pickers never show a
 * rule that is already over — or drop one early because this device's clock
 * runs ahead.
 */
export function useGhostExpiryRefetch(): void {
  const queryClient = useQueryClient();
  const { data } = useGhostSettings();
  const next = nextGhostEnd(data, serverNow());
  useEffect(() => {
    if (!next) return;
    const timer = setTimeout(
      () => void queryClient.invalidateQueries({ queryKey: mapKeys.ghost }),
      Math.min(Math.max(0, next - serverNow()) + 500, 2 ** 31 - 1),
    );
    return () => clearTimeout(timer);
  }, [next, queryClient]);
}
