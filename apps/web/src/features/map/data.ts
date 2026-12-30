import { type QueryClient, useQuery, useQueryClient } from "@tanstack/react-query";
import type { common, geo, social } from "@tokuly/api";
import {
  activeSosQuery,
  activeTripsQuery,
  gatheringsQuery,
  geoEventTold,
  ghostSettingsQuery,
  liveSharesQuery,
  type MapWords,
  mapFriendsQuery,
  mapKeys,
  mapViewsQuery,
  nextGhostEnd,
  placeAlertsQuery,
  positionsQuery,
  rereadAtGhostEnd,
  SAID_AS_NEWS,
  socialEffect,
} from "@tokuly/core/map";
import { saysItself } from "@tokuly/core/notifications/said-here";
import { rereadOnWelcome } from "@tokuly/core/query";
import { serverNow } from "@tokuly/core/server/clock";
import { useCallback, useEffect } from "react";
import { nameAsGiven, useNameOf } from "#/components/identity";
import i18n from "#/lib/i18n";
import { realtime } from "#/lib/realtime";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import {
  friendClient,
  interactionClient,
  locationClient,
  safetyClient,
  tripClient,
} from "./clients";
import { emitEffect, sayNews } from "./effects";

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
export { useServerNow } from "./clock";

// The map's keys live in `@tokuly/core/map`; the folder reads them from here.
export { mapKeys };

export type FriendUser = common.UserSummary;

const t = (key: string, options?: Record<string, unknown>) =>
  i18n.t(key, { ns: "map", ...options });

const friendsQuery = mapFriendsQuery(friendClient);

/** The caller's friends as they are read: until then nobody is not the same as no friends. */
export const useFriends = () => useQuery(friendsQuery);

/** Whether the friends have been read: until then nobody is known not to be one. */
export const useFriendsKnown = (): boolean => useFriends().isSuccess;

/** The caller's friends by user ID (empty until they are read: see `useFriends`). */
export function useFriendsById(): Record<string, social.Friend> {
  const { data } = useFriends();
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
  useQuery({ ...ghostSettingsQuery(locationClient), enabled });

export const useGatherings = () => useQuery(gatheringsQuery(locationClient));

export const useActiveTrips = () => useQuery(activeTripsQuery(tripClient));

export const useActiveSos = () => useQuery(activeSosQuery(safetyClient));

/** Somebody needs help right now, a friend or I. */
export function useSosRunning(): boolean {
  // Unread is quiet: the map's status line says what of the map was not read.
  const { data: sos } = useActiveSos();
  return Boolean(sos?.mine || sos?.friends.length);
}

export const usePlaceAlerts = () => useQuery(placeAlertsQuery(safetyClient));

export const useLiveShares = () => useQuery(liveSharesQuery(locationClient));

export const useMapViews = () => useQuery(mapViewsQuery(interactionClient));

/**
 * What the map itself draws from: friends, where they are, how they see me, who needs help, who is together, who is on
 * the way. A pin that is not there says nothing by itself, so its layers leave it to the status line to
 * say what was not read (`UnreadStatus`).
 */
export const useMapReads = () => [
  useFriends(),
  useFriendPositions(true),
  useGhostSettings(),
  useActiveSos(),
  useGatherings(),
  useActiveTrips(),
];

/** Any of `useMapReads` may still answer or fail: nobody knows yet what the status line has to say of them. */
export const useMapUnknown = () => useMapReads().some((read) => read.isPending);

/** What core needs to put an event into words, said once as it arrives. */
const words: MapWords = { t, nameOf: (user) => nameAsGiven({ user }) };

/** What core needs to put the map's things into words on the screen. */
export function useMapWords(): MapWords {
  const { t } = useTranslation("map");
  const nameOf = useNameOf();
  return {
    t: (key, options) => String(t(key as never, options as never)),
    nameOf: (user) => nameOf({ user }),
  };
}

/** Brings the map's cached queries in line with a pushed `GeoEvent`, and says what is worth saying. */
export function applyGeoEvent(
  queryClient: QueryClient,
  event: geo.GeoEvent,
  myId: string | undefined,
): void {
  const news = geoEventTold(queryClient, event, myId, words);
  if (!news) return;
  sayNews(news);
  if (news.effect) emitEffect(news.effect);
}

/**
 * That where friends are was read (they are the store's): once for all who ask, then kept current by
 * what every page takes (`./friend-positions.ts`).
 */
export const useFriendPositions = (enabled: boolean) =>
  useQuery({ ...positionsQuery(locationClient, useLocations.getState), enabled });

/**
 * Keeps everything the map shows in step with the server: one snapshot when
 * the connection (re)establishes, then the events pushed over the realtime
 * connection — gatherings, trips, alerts, SOS, and the things friends throw at
 * each other (friends' pins, and the trips themselves: `./friend-positions.ts`, on every page).
 */
export function useMapSync(): void {
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  useEffect(() => saysItself(SAID_AS_NEWS), []);
  useEffect(() => {
    const client = realtime();
    const offFrame = client.onFrame((frame) => {
      if (frame.topic) return; // Topic-scoped frames (a public share) belong to whoever subscribed.
      if (frame.body.case === "geo") applyGeoEvent(queryClient, frame.body.value, myId);
      else if (frame.body.case === "social") {
        const effect = socialEffect(frame.body.value.event, myId);
        if (effect) emitEffect(effect);
      }
    });
    // Pushed before the connection was up, or while it was down: an SOS must not wait for a refetch.
    const offWelcome = rereadOnWelcome(queryClient, client, [
      mapKeys.ghost,
      mapKeys.gatherings,
      mapKeys.sos,
      mapKeys.alerts,
    ]);
    client.start();
    return () => {
      offFrame();
      offWelcome();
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
  useEffect(() => rereadAtGhostEnd(queryClient, next, serverNow), [next, queryClient]);
}
