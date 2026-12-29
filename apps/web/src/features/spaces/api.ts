import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import { friendsInRooms, spacesQueries, TOGETHER_EVERY_MS } from "@tokuly/core/spaces";
import { api } from "#/lib/api";

export const spaceClient = () => api().service(spaces.SpaceService);
export const hangoutClient = () => api().service(spaces.HangoutService);

/** What this server offers: whether audio works at all, and its limits. */
export function useSpacesConfig() {
  return useQuery(spacesQueries.config(spaceClient));
}

/** One room as the caller sees it; `null` when there is none for them (gone, private, banned). */
export function useSpace(spaceId: string) {
  return useQuery(spacesQueries.space(spaceClient, spaceId));
}

export function useLiveSpaces(scope: spaces.LiveScope, tag = "", language = "") {
  return useInfiniteQuery(spacesQueries.live(spaceClient, scope, tag, language));
}

export function useUpcomingSpaces(tag = "", language = "", remindersOnly = false) {
  return useInfiniteQuery(spacesQueries.upcoming(spaceClient, tag, language, remindersOnly));
}

export function useMySpaces() {
  return useInfiniteQuery(spacesQueries.mine(spaceClient));
}

export function usePopularTags(language = "") {
  return useQuery(spacesQueries.tags(spaceClient, language));
}

/** Every place somebody the person knows is in right now: asked when a screen comes to show it, and again while it does. */
export function useTogether() {
  return useQuery({
    ...spacesQueries.together(spaceClient),
    refetchOnMount: "always",
    refetchInterval: TOGETHER_EVERY_MS,
  });
}

/** Friends who are inside a room or hangout the caller could enter right now. */
export function useFriendsInRooms(enabled = true) {
  return useQuery({ ...spacesQueries.together(spaceClient), select: friendsInRooms, enabled });
}

/**
 * The people inside a room (or, with PAST, who is gone). `data` is every
 * loaded page in one list; `hiddenCount` are listeners who are only counted.
 */
export function useParticipants(spaceId: string, filter: spaces.ParticipantFilter, enabled = true) {
  const query = useInfiniteQuery({
    ...spacesQueries.participants(spaceClient, spaceId, filter),
    enabled,
  });
  const pages = query.data?.pages ?? [];
  return {
    data: query.data ? pages.flatMap((page) => page.participants) : undefined,
    hiddenCount: pages.reduce((sum, page) => sum + page.hiddenCount, 0),
    paging: query,
  };
}

export function useBans(spaceId: string, enabled: boolean) {
  return useInfiniteQuery({ ...spacesQueries.bans(spaceClient, spaceId), enabled });
}

export function useSpaceInvites(spaceId: string, enabled: boolean) {
  return useInfiniteQuery({ ...spacesQueries.invites(spaceClient, spaceId), enabled });
}

export function useHangouts(enabled = true) {
  return useQuery({ ...spacesQueries.hangouts(hangoutClient), enabled });
}

/** One hangout; `null` when the caller is no part of it (any more). */
export function useHangout(hangoutId: string) {
  return useQuery(spacesQueries.hangout(hangoutClient, hangoutId));
}

export { useAllFriends as useFriends } from "#/lib/friends";
