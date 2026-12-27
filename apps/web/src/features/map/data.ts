import { type QueryClient, useQuery, useQueryClient } from "@tanstack/react-query";
import type { common, geo, social } from "@tokuly/api";
import {
  activeSosQuery,
  activeTripsQuery,
  gatheringsQuery,
  geoEventTold,
  keepSnapshots,
  liveSharesQuery,
  type MapWords,
  mapFriendsQuery,
  mapKeys,
  nextGhostEnd,
  placeAlertsQuery,
  readPositions,
} from "@tokuly/core/map";
import { rereadOnWelcome } from "@tokuly/core/query";
import { serverNow } from "@tokuly/core/server/clock";
import { useCallback, useEffect } from "react";
import { toast } from "sonner";
import { nameAsGiven, useNameOf } from "#/components/identity";
import i18n from "#/lib/i18n";
import { realtime } from "#/lib/realtime";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import {
  friendClient,
  interactionClient,
  locationClient,
  safetyClient,
  tripClient,
} from "./clients";
import { emitEffect } from "./effects";

export {
  conversationClient,
  dropClient,
  friendClient,
  interactionClient,
  locationClient,
  placeClient,
  safetyClient,
  tripClient,
} from "./clients";
export { useNow } from "./clock";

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

/**
 * What a friend takes from the viewer, where all there is at hand is who they are; nothing for
 * anybody else, and while it is read.
 */
export function useFriendReach(userId: string | undefined): common.PersonReach | undefined {
  const friends = useQuery({ ...friendsQuery, enabled: Boolean(userId) });
  return userId ? friends.data?.find(({ user }) => user?.id === userId)?.reach : undefined;
}

/** What a friend is called here: the nickname I gave them, else their display name. */
export function useFriendName() {
  const nameOf = useNameOf();
  return useCallback(
    (friend: social.Friend | undefined, user: common.UserSummary | undefined): string =>
      friend?.nickname || nameOf({ user }),
    [nameOf],
  );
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
export const words: MapWords = { t, nameOf: (user) => nameAsGiven({ user }) };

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
    default:
      break;
  }
}

const readFriendPositions = (cancelled: () => boolean) =>
  readPositions(locationClient, useLocations.getState(), cancelled);

/**
 * Where friends are, for a screen without the map that offers the way to one: read once for all who
 * ask, then kept current by the pushes every page takes (`./friend-positions.ts`).
 */
export const useFriendPositions = (enabled: boolean) =>
  useQuery({
    enabled,
    queryKey: mapKeys.positions,
    queryFn: async ({ signal }) => {
      await readFriendPositions(() => signal.aborted);
      return true;
    },
    staleTime: 60_000,
  });

/**
 * Keeps everything the map shows in step with the server: one snapshot when
 * the connection (re)establishes, then the events pushed over the realtime
 * connection — gatherings, trips, alerts, SOS, and the things friends throw at
 * each other (friends' pins: `./friend-positions.ts`, on every page).
 */
export function useMapSync(): void {
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  useEffect(() => {
    const client = realtime();
    const offFrame = client.onFrame((frame) => {
      if (frame.topic) return; // Topic-scoped frames (a public share) belong to whoever subscribed.
      if (frame.body.case === "geo") applyGeoEvent(queryClient, frame.body.value, myId);
      else if (frame.body.case === "social")
        applySocialEvent(queryClient, frame.body.value.event, myId);
    });
    // Pushed before the connection was up, or while it was down: an SOS must not wait for a refetch.
    const offWelcome = rereadOnWelcome(queryClient, client, [
      mapKeys.ghost,
      mapKeys.gatherings,
      mapKeys.trips,
      mapKeys.plansTrips,
      mapKeys.sos,
      mapKeys.alerts,
    ]);
    client.start();
    const offSnapshots = keepSnapshots(client, readFriendPositions);
    return () => {
      offFrame();
      offWelcome();
      offSnapshots();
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
