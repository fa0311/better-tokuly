import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { live, social, type video, wallet } from "@tokuly/api";
import { liveKeys, liveQueries } from "@tokuly/core/live";
import { nextCursor } from "@tokuly/core/query";
import { walletQueries } from "@tokuly/core/wallet";
import { useIsFocused } from "expo-router";
import { api } from "#/lib/api";

/**
 * Live streams in the query cache. The keys, query options and cache edits
 * are `@tokuly/core/live`; this file wires them to the phone's API client.
 * Every client is `api()` when called: whoever is signed in now. A request
 * that goes out after an await takes its client before the first one.
 */
export const streamClient = () => api().service(live.LiveStreamService);
export const chatClient = () => api().service(live.LiveChatService);
export const pollClient = () => api().service(live.LivePollService);
export const clipClient = () => api().service(live.ClipService);
export const giftClient = () => api().service(live.LiveGiftService);
const friendClient = () => api().service(social.FriendService);
export const analyticsClient = () => api().service(live.LiveAnalyticsService);
export const overlayClient = () => api().service(live.OverlayService);
const walletClient = () => api().service(wallet.WalletService);

/** Who helps moderate a channel's chats. */
export const useModerators = (channelId: string) =>
  useQuery(liveQueries.moderators(chatClient, channelId));

/** The channels of others the person moderates. */
export const useModeratedChannels = () => useQuery(liveQueries.moderatedChannels(chatClient));

/** Who is timed out of a channel's chats or banned, newest first. */
export const useRestrictions = (channelId: string) =>
  useInfiniteQuery(liveQueries.restrictions(chatClient, channelId));

/** The words that may not appear in a channel's chats. */
export const useBannedWords = (channelId: string) =>
  useQuery(liveQueries.bannedWords(chatClient, channelId));

/** Whose raids a channel takes, and the server's hourly limit. */
export const useRaidSettings = (channelId: string) =>
  useQuery(liveQueries.raidSettings(streamClient, channelId));

/** A stream page as the viewer sees it; `null` when it is gone or not theirs to see. */
export function useStream(streamId: string) {
  return useQuery({ ...liveQueries.stream(streamClient, streamId), enabled: streamId !== "" });
}

/** The gift ladder (twelve colours by coin amount). */
export function useGiftTiers() {
  return useQuery(liveQueries.tiers(giftClient));
}

/** Whom the viewer blocked: their pushed lines stay out of every chat. */
export function useBlockedIds() {
  return useQuery(liveQueries.blocked(friendClient));
}

/** Friends' streams (friends-only ones included): on air first, then the scheduled ones. */
export function useFriendStreams() {
  return useQuery({
    queryKey: liveKeys.friends,
    queryFn: async () => (await streamClient().listFriendStreams({ page: { limit: 20 } })).streams,
    staleTime: 30_000,
  });
}

/** The channels the viewer subscribes to that are on air. */
export function useSubscribedStreams() {
  return useQuery({
    queryKey: liveKeys.subscribed,
    queryFn: async () =>
      (await streamClient().listSubscribedStreams({ page: { limit: 20 } })).streams,
    staleTime: 30_000,
  });
}

/** Public streams on air, most watched first, narrowed to a genre. */
export function useLiveNow(category: video.VideoCategory) {
  return useInfiniteQuery({
    queryKey: liveKeys.liveNow(category, ""),
    queryFn: ({ pageParam }) =>
      streamClient().listLiveStreams({
        category,
        game: "",
        page: { cursor: pageParam, limit: 20 },
      }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
}

/** Public streams that are scheduled, the soonest first. */
export function useUpcoming(category: video.VideoCategory) {
  return useInfiniteQuery({
    queryKey: liveKeys.upcoming(category),
    queryFn: ({ pageParam }) =>
      streamClient().listUpcomingStreams({ category, page: { cursor: pageParam, limit: 20 } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
}

/** The gifts the person sent, newest first. */
export function useSentGifts() {
  return useInfiniteQuery({
    queryKey: liveKeys.sentGifts,
    queryFn: ({ pageParam }) =>
      giftClient().listSentGifts({ page: { cursor: pageParam, limit: 30 } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
}

/** The gifts one of the person's channels received (on one stream, if given), newest first, with their totals. */
export function useReceivedGifts(channelId: string, streamId?: string) {
  return useInfiniteQuery(liveQueries.receivedGifts(giftClient, channelId, streamId));
}

/**
 * Who is watching a stream on air, for those who moderate it. Read again and again only while its
 * screen is in front: one opened over it (a viewer's profile) stops that.
 */
export function useViewers(stream: live.Stream) {
  const enabled = useIsFocused() && stream.summary?.status === live.StreamStatus.LIVE;
  return useInfiniteQuery({
    ...liveQueries.viewers(streamClient, stream.summary?.id ?? ""),
    enabled,
  });
}

/** A stream's polls, newest first. */
export const usePolls = (streamId: string) => useQuery(liveQueries.polls(pollClient, streamId));

/** The streams on air a stream's viewers could be sent to. */
export const useRaidTargets = (streamId: string) =>
  useQuery(liveQueries.raidTargets(streamClient, streamId));

/** Who gave the most on a stream. */
export function useTopSupporters(streamId: string) {
  return useQuery({
    queryKey: liveKeys.supporters(streamId),
    queryFn: async () => (await giftClient().listTopSupporters({ streamId, limit: 5 })).supporters,
  });
}

/**
 * The viewer's spendable coins: the wallet's own balance in the cache
 * (`walletKeys.balance`), so a bonus claimed in the wallet or a push shows
 * here too. Read again after every gift.
 */
export function useCoins() {
  const queryClient = useQueryClient();
  return useQuery({
    ...walletQueries.balance(walletClient, queryClient),
    select: (balance) => balance.coins,
    staleTime: 10_000,
  });
}

/** Every stream of a channel, whatever its state, newest first. */
export function useChannelStreams(channelId: string) {
  return useInfiniteQuery({
    queryKey: liveKeys.channelStreams(channelId, live.StreamStatus.UNSPECIFIED),
    queryFn: ({ pageParam }) =>
      streamClient().listChannelStreams({ channelId, page: { cursor: pageParam, limit: 30 } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled: channelId !== "",
  });
}
