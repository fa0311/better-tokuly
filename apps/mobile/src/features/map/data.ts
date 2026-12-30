import { useQuery, useQueryClient } from "@tanstack/react-query";
import { chat, type common, feed, geo, social } from "@tokuly/api";
import { reelTrayQuery } from "@tokuly/core/happenings";
import {
  activeSosQuery,
  activeTripsQuery,
  friendsTold,
  gatheringsQuery,
  geoEventTold,
  ghostSettingsQuery,
  keepPositions,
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
} from "@tokuly/core/map";
import { saysItself } from "@tokuly/core/notifications/said-here";
import { rereadOnWelcome } from "@tokuly/core/query";
import { serverNow } from "@tokuly/core/server/clock";
import { useCallback, useEffect } from "react";
import { useHeld } from "#/components/held";
import { nameAsGiven, useNameOf } from "#/components/identity";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import i18n from "#/lib/i18n";
import { realtime } from "#/lib/realtime";
import { tell } from "#/lib/say";
import { emitEffect } from "./effects";
import { useLocations } from "./locations-store";

export const locationClient = () => api().service(geo.LocationService);
export const safetyClient = () => api().service(geo.SafetyService);
export const tripClient = () => api().service(geo.TripService);
export const dropClient = () => api().service(geo.DropService);
export const placeClient = () => api().service(geo.PlaceService);
export const conversationClient = () => api().service(chat.ConversationService);
export const friendClient = () => api().service(social.FriendService);
export const mapStoryClient = () => api().service(feed.MapStoryService);
export const interactionClient = () => api().service(social.InteractionService);

/** What core needs to put the map's things into words. */
export const words: MapWords = {
  t: (key, options) => i18n.t(key, { ns: "map", ...options }),
  nameOf: (user) => nameAsGiven({ user }),
};

/** That where friends are was read; they are the store's, kept current by {@link useMapSync}. */
export const useFriendPositions = () =>
  useQuery(positionsQuery(locationClient, useLocations.getState));

/** Every friend of the account, as the map reads them. */
export const useAllFriends = (enabled = true) =>
  useQuery({ ...mapFriendsQuery(friendClient), enabled });

/** Whether the friends have been read: until then nobody is known not to be one. */
export const useFriendsKnown = (): boolean => useAllFriends().data !== undefined;

/**
 * What the map itself draws from: friends, where they are, how they see me, who needs help, who is together, who is on
 * the way. A pin that is not there says nothing by itself, so its layers leave it to the status line to
 * say what was not read (`UnreadStatus`).
 */
export const useMapReads = () => [
  useAllFriends(),
  useFriendPositions(),
  useGhostSettings(),
  useActiveSos(),
  useGatherings(),
  useActiveTrips(),
];

/** Any of `useMapReads` may still answer or fail: nobody knows yet what the status line has to say of them. */
export const useMapUnknown = () => useMapReads().some((read) => read.isPending);

/** The caller's friends by user ID (every page of them). */
export function useFriendsById(): Record<string, social.Friend> {
  const { data } = useAllFriends();
  const byId: Record<string, social.Friend> = {};
  for (const friend of data ?? []) if (friend.user) byId[friend.user.id] = friend;
  return byId;
}

/**
 * What a friend takes from the viewer, where all there is at hand is who they are; nothing for
 * anybody else. Whether something is there at all hangs on it, so the page waits for the answer.
 */
export function useFriendReach(userId: string | undefined): common.PersonReach | undefined {
  const friends = useQuery({ ...mapFriendsQuery(friendClient), enabled: Boolean(userId) });
  useHeld(friends);
  return userId ? friends.data?.find(({ user }) => user?.id === userId)?.reach : undefined;
}

/** Whose reels there are to play. */
export const useReelTray = (enabled: boolean) =>
  useQuery({ ...reelTrayQuery(mapStoryClient), enabled });

/** What a friend is called here: the nickname I gave them, else their display name. */
export function useFriendName() {
  const nameOf = useNameOf();
  return useCallback(
    (friend: social.Friend | undefined): string =>
      friend?.nickname || nameOf({ user: friend?.user }),
    [nameOf],
  );
}

export const useGhostSettings = (enabled = true) =>
  useQuery({ ...ghostSettingsQuery(locationClient), enabled });

/** The running SOS the account may see: its own and its friends'. */
export const useActiveSos = () => useQuery(activeSosQuery(safetyClient));

/** Somebody needs help right now, a friend or I. */
export function useSosRunning(): boolean {
  // Unread is quiet: the map's status line says what of the map was not read.
  const { data: sos } = useActiveSos();
  return Boolean(sos?.mine || sos?.friends.length);
}

/** The gatherings the account sees. */
export const useGatherings = () => useQuery(gatheringsQuery(locationClient));

/** The trips under way the account sees: its own and its friends'. */
export const useActiveTrips = () => useQuery(activeTripsQuery(tripClient));

export const usePlaceAlerts = () => useQuery(placeAlertsQuery(safetyClient));

export const useLiveShares = () => useQuery(liveSharesQuery(locationClient));

/** Who looked at the account's pin in the last day. */
export const useMapViews = () => useQuery(mapViewsQuery(interactionClient));

/**
 * Asks for the ghost settings again the moment a timed rule ends (by the server's clock), so that
 * what is shown is never a rule that is over.
 */
function useGhostExpiryRefetch(): void {
  const queryClient = useQueryClient();
  const { data } = useGhostSettings();
  const next = nextGhostEnd(data, serverNow());
  useEffect(() => rereadAtGhostEnd(queryClient, next, serverNow), [next, queryClient]);
}

/**
 * Keeps friends' pins in step with the server while someone is signed in:
 * a snapshot when the connection (re)establishes, then the pushed events.
 * Someone who stops being visible (unfriended, blocked, banned) leaves the
 * map at once (an ended friendship: `./forget-user.ts`); everything is
 * dropped when the account changes. What else is pushed about the map (trips, alerts, gatherings, an
 * SOS) is kept and said here too.
 */
export function useMapSync(): void {
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  useGhostExpiryRefetch();
  // Unread is quiet: the map says it (`UnreadStatus`), and a friend's card.
  useFriendPositions();
  useEffect(() => saysItself(SAID_AS_NEWS), []);
  useEffect(() => {
    const client = realtime();

    // Where friends were last seen is on the device (`mapKeys.lastPins`, a kept query): shown
    // until the first snapshot answers, and at all without the network. What the map holds is
    // written back as it changes, so someone who left it is out of the next copy.
    const keptPins = queryClient.getQueryData<geo.FriendLocation[]>(mapKeys.lastPins);
    if (keptPins?.length) useLocations.getState().showKept(keptPins);
    const offPins = useLocations.subscribe((state, before) => {
      if (state.friends !== before.friends)
        queryClient.setQueryData(mapKeys.lastPins, Object.values(state.friends));
    });

    // The ghost settings may have changed on another device before the connection was up, or while it was
    // down; an SOS sent then must not wait for a refetch.
    const offWelcome = rereadOnWelcome(queryClient, client, [
      mapKeys.positions,
      mapKeys.ghost,
      mapKeys.sos,
      mapKeys.gatherings,
      mapKeys.trips,
      mapKeys.plansTrips,
      mapKeys.alerts,
    ]);
    const offFrame = client.onFrame((frame) => {
      friendsTold(queryClient, useLocations.getState(), frame);
      if (frame.topic || frame.body.case !== "geo") return;
      const news = geoEventTold(queryClient, frame.body.value, myId, words);
      if (!news) return;
      tell(news);
      if (news.effect) emitEffect(news.effect);
    });
    client.start();
    const offPositions = keepPositions(queryClient, client);
    return () => {
      // First: emptying the map for the next account is not what the device keeps of this one.
      offPins();
      offFrame();
      offWelcome();
      useLocations.getState().clear();
      offPositions();
    };
  }, [queryClient, myId]);
}
