import { useQuery, useQueryClient } from "@tanstack/react-query";
import { chat, type common, feed, geo, social } from "@tokuly/api";
import { reelTrayQuery } from "@tokuly/core/happenings";
import {
  activeSosQuery,
  activeTripsQuery,
  friendPinTold,
  gatheringsQuery,
  geoEventTold,
  liveSharesQuery,
  type MapNews,
  type MapWords,
  mapFriendsQuery,
  mapKeys,
  nextGhostEnd,
  placeAlertsQuery,
} from "@tokuly/core/map";
import { reread, rereadOnWelcome } from "@tokuly/core/query";
import { serverNow } from "@tokuly/core/server/clock";
import { useEffect } from "react";
import { nameOf } from "#/components/identity";
import { useHold } from "#/components/show-together";
import { toast } from "#/components/toast";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import i18n from "#/lib/i18n";
import { realtime } from "#/lib/realtime";
import { useLocations } from "./locations-store";

export const locationClient = () => api().service(geo.LocationService);
export const safetyClient = () => api().service(geo.SafetyService);
export const tripClient = () => api().service(geo.TripService);
export const placeClient = () => api().service(geo.PlaceService);
export const conversationClient = () => api().service(chat.ConversationService);
export const friendClient = () => api().service(social.FriendService);
export const mapStoryClient = () => api().service(feed.MapStoryService);
const interactionClient = () => api().service(social.InteractionService);

/** What core needs to put the map's things into words. */
export const words: MapWords = {
  t: (key, options) => i18n.t(key, { ns: "map", ...options }),
  nameOf: (user) => nameOf({ user }),
};

const useAllFriends = () => useQuery(mapFriendsQuery(friendClient));

/** Whether the friends have been read: until then nobody is known not to be one. */
export const useFriendsKnown = (): boolean => useAllFriends().data !== undefined;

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
  useHold(friends);
  return userId ? friends.data?.find(({ user }) => user?.id === userId)?.reach : undefined;
}

/** Whose reels there are to play. */
export const useReelTray = (enabled: boolean) =>
  useQuery({ ...reelTrayQuery(mapStoryClient), enabled });

/** What a friend is called here: the nickname I gave them, else their display name. */
export function friendName(friend: social.Friend | undefined): string {
  return friend?.nickname || nameOf({ user: friend?.user }) || "";
}

export const useGhostSettings = (enabled = true) =>
  useQuery({
    queryKey: mapKeys.ghost,
    queryFn: () => locationClient().getGhostSettings({}),
    enabled,
    staleTime: 60_000,
  });

/** The running SOS the account may see: its own and its friends'. */
export const useActiveSos = () => useQuery(activeSosQuery(safetyClient));

/** The gatherings the account sees. */
export const useGatherings = () => useQuery(gatheringsQuery(locationClient));

/** The trips under way the account sees: its own and its friends'. */
export const useActiveTrips = () => useQuery(activeTripsQuery(tripClient));

export const usePlaceAlerts = () => useQuery(placeAlertsQuery(safetyClient));

export const useLiveShares = () => useQuery(liveSharesQuery(locationClient));

/** Who looked at the account's pin in the last day. */
export const useMapViews = () =>
  useQuery({
    queryKey: mapKeys.mapViews,
    queryFn: () => interactionClient().getMapViews({}),
    staleTime: 60_000,
  });

/** What everybody hears the moment it happens (an SOS, an arrival), whatever screen is open. */
function announce({ tone, text, icon }: MapNews): void {
  if (tone === "alarm") toast.error(text, { duration: 15_000 });
  else if (tone === "success") toast.success(text);
  else toast(text, { icon });
}

/**
 * Asks for the ghost settings again the moment a timed rule ends (by the server's clock), so that
 * what is shown is never a rule that is over.
 */
function useGhostExpiryRefetch(): void {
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
  useEffect(() => {
    const client = realtime();
    let cancelled = false;
    const locations = useLocations.getState();

    // Where friends were last seen is on the device (`mapKeys.lastPins`, a kept query): shown
    // until the first snapshot answers, and at all without the network. What the map holds is
    // written back as it changes, so someone who left it is out of the next copy.
    const keptPins = queryClient.getQueryData<geo.FriendLocation[]>(mapKeys.lastPins);
    if (keptPins?.length) useLocations.getState().showKept(keptPins);
    const offPins = useLocations.subscribe((state, before) => {
      if (state.friends !== before.friends)
        queryClient.setQueryData(mapKeys.lastPins, Object.values(state.friends));
    });

    const loadSnapshot = async () => {
      const ticket = useLocations.getState().askSnapshot();
      try {
        const response = await locationClient().listFriendLocations({});
        if (!cancelled) useLocations.getState().setSnapshot(response, ticket);
      } catch {
        // The live stream still delivers updates; the next reconnect retries.
      }
    };
    const forget = (userId: string, removalSequence: bigint) => {
      useLocations.getState().remove(userId, removalSequence);
      void reread(queryClient, [mapKeys.friends]);
    };

    // The ghost settings may have changed on another device before the connection was up, or while it was
    // down; an SOS sent then must not wait for a refetch.
    const offWelcome = rereadOnWelcome(queryClient, client, [
      mapKeys.ghost,
      mapKeys.sos,
      mapKeys.gatherings,
      mapKeys.trips,
      mapKeys.alerts,
    ]);
    const offFrame = client.onFrame((frame) => {
      if (frame.topic) return; // Topic-scoped frames belong to whoever subscribed.
      const body = frame.body;
      if (body.case === "welcome") void loadSnapshot();
      else if (body.case === "presence") {
        locations.setOnline(body.value.userId, body.value.online);
      } else if (body.case === "geo") {
        const { event, removalSequence } = body.value;
        if (event.case === "location") {
          useLocations.getState().upsert(event.value, removalSequence);
          friendPinTold(queryClient, event.value.userId, removalSequence);
        } else if (event.case === "locationRemovedUserId") forget(event.value, removalSequence);
        const news = geoEventTold(queryClient, body.value, myId, words);
        if (news) announce(news);
      } else if (body.case === "social" && body.value.event.case === "friendRequestAccepted") {
        void queryClient.invalidateQueries({ queryKey: mapKeys.friends });
      } else if (body.case === "social" && body.value.event.case === "mapView") {
        void queryClient.invalidateQueries({ queryKey: mapKeys.mapViews });
      }
    });
    // A new friend (whichever side accepted, from whichever screen): their pin may be there to see.
    let known: Set<string> | null = null;
    const offCache = queryClient.getQueryCache().subscribe((event) => {
      if (event.type !== "updated" || event.action.type !== "success") return;
      if (event.query.queryHash !== JSON.stringify(mapKeys.friends)) return;
      const ids = new Set((event.query.state.data as social.Friend[]).map((f) => f.user?.id ?? ""));
      const added = known !== null && [...ids].some((id) => !known?.has(id));
      known = ids;
      if (added) void loadSnapshot();
    });
    // Friends' pins are pushed only while the app is in front: back, look again.
    const offForeground = client.onForeground(() => void loadSnapshot());
    client.start();
    void loadSnapshot();
    return () => {
      cancelled = true;
      // First: emptying the map for the next account is not what the device keeps of this one.
      offPins();
      offFrame();
      offWelcome();
      offForeground();
      offCache();
      useLocations.getState().clear();
    };
  }, [queryClient, myId]);
}
