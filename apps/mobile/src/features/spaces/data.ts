import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import { friendsInRooms, spacesQueries, TOGETHER_EVERY_MS } from "@tokuly/core/spaces";
import { useIsFocused } from "expo-router";
import { api } from "#/lib/api";

/**
 * Rooms and hangouts in the query cache. The keys, query options and cache
 * edits are `@tokuly/core/spaces`; this file wires them to the phone's API
 * client. Every client is `api()` when called: whoever is signed in now.
 */
export const spaceClient = () => api().service(spaces.SpaceService);
export const hangoutClient = () => api().service(spaces.HangoutService);

/** Whether this server has audio at all, and its limits. */
export function useSpacesConfig() {
  return useQuery(spacesQueries.config(spaceClient));
}

/** One room as the viewer sees it; `null` when there is none for them. */
export function useSpace(spaceId: string) {
  return useQuery({ ...spacesQueries.space(spaceClient, spaceId), enabled: spaceId !== "" });
}

export function useLiveSpaces(scope: spaces.LiveScope, tag = "", language = "") {
  return useInfiniteQuery(spacesQueries.live(spaceClient, scope, tag, language));
}

/** The viewer's own rooms, planned, live and past. */
export function useMySpaces() {
  return useInfiniteQuery(spacesQueries.mine(spaceClient));
}

export function useUpcomingSpaces(tag = "", language = "", remindersOnly = false) {
  return useInfiniteQuery(spacesQueries.upcoming(spaceClient, tag, language, remindersOnly));
}

/** The tags of the public rooms that are on, the most used first. */
export function usePopularTags(language = "") {
  return useQuery(spacesQueries.tags(spaceClient, language));
}

/** Every place somebody the person knows is in right now: asked when a screen comes to show it, and again while it does. */
export function useTogether() {
  return useQuery({
    ...spacesQueries.together(spaceClient),
    refetchOnMount: "always",
    refetchInterval: TOGETHER_EVERY_MS,
    subscribed: useIsFocused(),
  });
}

/** Friends who are inside a room or hangout the viewer could enter right now. */
export function useFriendsInRooms(enabled = true) {
  return useQuery({ ...spacesQueries.together(spaceClient), select: friendsInRooms, enabled });
}

/**
 * The people inside a room in one list, and how many listeners it leaves
 * unnamed (they keep their online status to themselves).
 */
export function useParticipants(spaceId: string, filter: spaces.ParticipantFilter, enabled = true) {
  const query = useInfiniteQuery({
    ...spacesQueries.participants(spaceClient, spaceId, filter),
    enabled,
  });
  const pages = query.data?.pages ?? [];
  return {
    people: pages.flatMap((page) => page.participants),
    hiddenCount: pages.reduce((sum, page) => sum + page.hiddenCount, 0),
    paging: query,
  };
}

/** Who is banned from a room (moderators only). */
export function useBans(spaceId: string, enabled: boolean) {
  return useInfiniteQuery({ ...spacesQueries.bans(spaceClient, spaceId), enabled });
}

/** Who holds an invitation to a room (moderators only). */
export function useSpaceInvites(spaceId: string, enabled: boolean) {
  return useInfiniteQuery({ ...spacesQueries.invites(spaceClient, spaceId), enabled });
}

/** The viewer's hangouts and the invitations waiting for an answer. */
export function useHangouts() {
  return useQuery(spacesQueries.hangouts(hangoutClient));
}

/** One hangout; `null` when the viewer is no part of it (any more). */
export function useHangout(hangoutId: string) {
  return useQuery({
    ...spacesQueries.hangout(hangoutClient, hangoutId),
    enabled: hangoutId !== "",
  });
}
