import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { community } from "@tokuly/api";
import {
  communityQueries,
  type DirectoryOptions,
  type ThreadListOptions,
  uniqueById,
} from "@tokuly/core/community";
import { TOGETHER_EVERY_MS } from "@tokuly/core/spaces";
import { useIsFocused } from "expo-router";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";

export { asAccount };

/**
 * Communities in the query cache. The keys, query options and cache edits
 * are `@tokuly/core/community`; this file wires them to the phone's API
 * client. Every client is `api()` when called: whoever is signed in now.
 */
export const communityClient = () => api().service(community.CommunityService);
export const boardClient = () => api().service(community.CommunityBoardService);
export const discoveryClient = () => api().service(community.CommunityDiscoveryService);
export const moderationClient = () => api().service(community.CommunityModerationService);

/** The most pictures a thread or a reply takes (the server's limit). */
export const MAX_IMAGES = 4;

/** Strings of this area (`@tokuly/i18n`). */
export const NS = "community";

/** One community as the caller sees it; `null` when it does not exist for them. */
export function useCommunity(idOrHandle: string) {
  return useQuery({
    ...communityQueries.community(communityClient, idOrHandle),
    enabled: idOrHandle !== "",
  });
}

/** The caller's communities and the requests they wait on. */
export function useMyCommunities() {
  const query = useInfiniteQuery(communityQueries.my(communityClient));
  const pages = query.data?.pages;
  return {
    ...query,
    communities: pages?.flatMap((page) => page.communities),
    requested: pages?.[0]?.requested ?? [],
  };
}

export function useDirectory(options: DirectoryOptions) {
  return useInfiniteQuery(communityQueries.directory(discoveryClient, options));
}

export function useTrending(category: community.CommunityCategory) {
  return useQuery(communityQueries.trending(discoveryClient, category));
}

export function useFriendsCommunities() {
  return useInfiniteQuery(communityQueries.friends(discoveryClient));
}

export function useSchoolCommunities() {
  return useInfiniteQuery(communityQueries.school(discoveryClient));
}

export function usePopularTags(category: community.CommunityCategory) {
  return useQuery(communityQueries.popularTags(discoveryClient, category));
}

/** The threads the caller follows, those with something new marked so: asked as `useTogether` is, as no push says that somebody answered. */
export function useFollowedThreads() {
  return useInfiniteQuery({
    ...communityQueries.followed(boardClient),
    refetchOnMount: "always",
    refetchInterval: TOGETHER_EVERY_MS,
    subscribed: useIsFocused(),
  });
}

export function useMembers(communityId: string, query: string, role: community.MemberRole) {
  return useInfiniteQuery({
    ...communityQueries.members(communityClient, communityId, query, role),
    enabled: communityId !== "",
  });
}

export function useInvitePreview(code: string) {
  return useQuery(communityQueries.invitePreview(communityClient, code));
}

export function useChannels(communityId: string, enabled = true) {
  return useQuery({ ...communityQueries.channels(boardClient, communityId), enabled });
}

/** A board: the pinned threads on top, then the list (the hot order may repeat one across pages). */
export function useThreads(communityId: string, options: ThreadListOptions, enabled = true) {
  const query = useInfiniteQuery({
    ...communityQueries.threads(boardClient, communityId, options),
    enabled,
  });
  const pages = query.data?.pages;
  return {
    ...query,
    pinned: pages?.[0]?.pinned ?? [],
    threads: pages && uniqueById(pages.flatMap((page) => page.items)),
  };
}

export function useAnnouncements(communityId: string, enabled = true) {
  return useInfiniteQuery({ ...communityQueries.announcements(boardClient, communityId), enabled });
}

/** One thread by UUID or short ID; `null` when it is gone or not the caller's to read. */
export function useThread(threadId: string) {
  return useQuery(communityQueries.thread(boardClient, threadId));
}

/** A thread's replies, in the order chosen. */
export function useReplies(threadUuid: string, newestFirst: boolean, enabled = true) {
  return useInfiniteQuery({
    ...communityQueries.replies(boardClient, threadUuid, newestFirst),
    enabled,
  });
}

/** Every item of a paged list. */
export function itemsOf<T>(data: { pages: { items: T[] }[] } | undefined): T[] {
  return data?.pages.flatMap((page) => page.items) ?? [];
}

// ───────────── Staff ─────────────

export const useJoinRequests = (communityId: string) =>
  useInfiniteQuery(communityQueries.joinRequests(communityClient, communityId));

export const useBans = (communityId: string) =>
  useInfiniteQuery(communityQueries.bans(moderationClient, communityId));

export const useSafetySettings = (communityId: string) =>
  useQuery(communityQueries.safety(moderationClient, communityId));

export const useReviewQueue = (communityId: string) =>
  useInfiniteQuery(communityQueries.reviewQueue(moderationClient, communityId));

export const useModerationLog = (communityId: string, action: community.ModerationAction) =>
  useInfiniteQuery(communityQueries.moderationLog(moderationClient, communityId, action));

export const useContentHistory = (content: community.ContentRef["content"]) =>
  useQuery(communityQueries.contentHistory(moderationClient, content));
