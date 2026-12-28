import {
  infiniteQueryOptions,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { create, shorts, video } from "@tokuly/api";
import type { ShareSurface } from "@tokuly/core/engagement";
import { nextCursor } from "@tokuly/core/query";
import {
  type FeedContext,
  isSwipeOnly,
  type ListOptions,
  type ListPage,
  listKey,
  loadListPage,
  patchShortEverywhere,
  patchViewer,
  removeShortEverywhere,
  SHORT_SHARE_TARGET,
  type ShortClients,
  type Stay,
  shortKeys,
} from "@tokuly/core/shorts";
import { SHORTS_ANSWERS } from "@tokuly/core/shorts/answers";
import { videoKeys } from "@tokuly/core/video";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";

/**
 * Shorts in the query cache. The pages of every feed and grid, the cache
 * edits and the stay meter are `@tokuly/core/shorts`; this file wires them
 * to the phone's API client.
 */
export const shortClient = () => api().service(shorts.ShortService);
export const feedClient = () => api().service(shorts.ShortFeedService);
export const discoveryClient = () => api().service(shorts.ShortDiscoveryService);

const clients: ShortClients = { shorts: shortClient, feed: feedClient, discovery: discoveryClient };

export function listQuery(context: FeedContext, options: ListOptions = {}) {
  return infiniteQueryOptions({
    queryKey: listKey(context, options),
    queryFn: ({ pageParam }): Promise<ListPage> =>
      loadListPage(clients, context, pageParam, options),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    // A feed is walked through: it must not rearrange itself under the viewer.
    ...(isSwipeOnly(context) ? { staleTime: Number.POSITIVE_INFINITY } : {}),
  });
}

/** The list behind a feed context (a feed, a hashtag, a sound…), page by page. */
export function useShortList(context: FeedContext, options: ListOptions = {}) {
  return useInfiniteQuery(listQuery(context, options));
}

/**
 * "Not interested": the short leaves every list at once, and the toast offers to take it back,
 * which puts the lists back as they were (the web's `useNotInterested`).
 */
export function useNotInterested(short: shorts.Short) {
  const queryClient = useQueryClient();
  const fail = (error: unknown) => {
    toast.error(errorMessage(error, { namespace: "shorts" }));
  };
  return async () => {
    const before = queryClient.getQueriesData({ queryKey: shortKeys.all });
    const drop = () => {
      // Marked on the short's own entry (a feed opened on it drops it), then gone from every list.
      patchViewer(queryClient, short.id, { notInterested: true });
      removeShortEverywhere(queryClient, short.id);
    };
    const restore = () => {
      for (const [key, data] of before) queryClient.setQueryData(key, data);
    };
    const undo = async () => {
      restore();
      try {
        await asAccount((account) =>
          account.api.service(shorts.ShortFeedService).undoNotInterested({ shortId: short.id }),
        );
      } catch (error) {
        drop();
        fail(error);
      }
    };
    drop();
    try {
      const marked = await asAccount((account) =>
        account.api.service(shorts.ShortFeedService).markNotInterested({ shortId: short.id }),
      );
      if (!marked) return;
      say(SHORTS_ANSWERS, "notInterested.done", {}, { step: () => void undo() });
    } catch (error) {
      restore();
      fail(error);
    }
  };
}

/** The creator's own shorts in one state or all, newest first; still-processing ones are looked at again. */
export function useMyShorts(channelId: string, status: shorts.ShortStatus, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: shortKeys.mine(channelId, status),
    queryFn: ({ pageParam }) =>
      shortClient().listMyShorts({ channelId, status, page: { cursor: pageParam, limit: 24 } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled,
    refetchInterval: (query) =>
      query.state.data?.pages.some((page) =>
        page.shorts.some((short) => short.status === shorts.ShortStatus.PROCESSING),
      )
        ? 5_000
        : false,
  });
}

export function useHashtag(tag: string) {
  return useQuery({
    queryKey: shortKeys.hashtag(tag),
    queryFn: async () => (await discoveryClient().getHashtag({ tag })).hashtag,
    retry: false,
  });
}

export function useSound(soundId: string | undefined) {
  return useQuery({
    queryKey: shortKeys.sound(soundId ?? ""),
    queryFn: async () => (await discoveryClient().getSound({ soundId: soundId ?? "" })).sound,
    enabled: Boolean(soundId),
  });
}

/** One short by its ID or short ID (a remix is made of it). */
export function useShort(shortId: string | undefined) {
  return useQuery({
    queryKey: shortKeys.short(shortId ?? ""),
    queryFn: async () => (await shortClient().getShort({ shortId: shortId ?? "" })).short!,
    enabled: Boolean(shortId),
    retry: false,
    // One's own, still being processed or with a new cover on its way, is looked at again.
    refetchInterval: ({ state: { data } }) =>
      data?.status === shorts.ShortStatus.PROCESSING || data?.studio?.coverPending ? 5_000 : false,
  });
}

/** The signed-in person's channels, default first: a short is posted to one of them. */
export function useMyChannels() {
  return useQuery({
    queryKey: videoKeys.myChannels,
    queryFn: () => api().service(video.ChannelService).listMyChannels({}),
    staleTime: 60_000,
  });
}

/** Sounds to attach to a new short, the ones in use first. */
export function useSoundSuggestions(query: string, enabled: boolean) {
  return useQuery({
    queryKey: shortKeys.soundSuggestions(query),
    queryFn: async () => (await discoveryClient().suggestSounds({ query, limit: 8 })).sounds,
    enabled,
    staleTime: 60_000,
  });
}

export function useHashtagSuggestions(prefix: string) {
  return useQuery({
    queryKey: shortKeys.hashtagSuggestions(prefix),
    queryFn: async () => (await discoveryClient().suggestHashtags({ prefix, limit: 8 })).hashtags,
    enabled: prefix.length > 0,
    staleTime: 60_000,
  });
}

/**
 * Records a share of a short (shorts count their own, for ranking) and
 * answers with the link to pass on: the `record` of `ShareAction`.
 */
export function useShortShareLink(short: shorts.Short): (way: ShareSurface) => Promise<string> {
  const queryClient = useQueryClient();
  return async (way) => {
    const response = await shortClient().shareShort({
      shortId: short.id,
      target: SHORT_SHARE_TARGET[way],
    });
    patchShortEverywhere(queryClient, short.id, (current) => ({
      ...current,
      shareCount: response.shareCount,
    }));
    return response.url;
  };
}

/**
 * Hands a finished stay to the server through `feed`, the client of the
 * account that watched: taken when the stay began, so a stay that ends after
 * a switch is never reported as the next account. A lost report is a lost
 * view, not something to bother the viewer with.
 */
export function reportStay(
  feed: ReturnType<typeof feedClient>,
  shortId: string,
  source: shorts.PlaybackSource,
  stay: Stay,
): void {
  if (stay.watchedMs <= 0 && stay.completions === 0) return;
  const report = create(shorts.PlaybackReportSchema, {
    shortId,
    source,
    watchedMs: BigInt(stay.watchedMs),
    completions: stay.completions,
  });
  feed.reportPlayback({ reports: [report] }).catch(() => {});
}
