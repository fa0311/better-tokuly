import {
  type QueryClient,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { notes } from "@tokuly/api";
import {
  CHANNEL_COLORS,
  CHANNEL_DESCRIPTION_MAX,
  CHANNEL_NAME_MAX,
  type ChannelTab,
  channelKeys,
} from "@tokuly/core/notes";

export { CHANNEL_COLORS, CHANNEL_DESCRIPTION_MAX, CHANNEL_NAME_MAX, type ChannelTab, channelKeys };

const FILTERS: Record<ChannelTab, notes.ChannelFilter> = {
  featured: notes.ChannelFilter.FEATURED,
  followed: notes.ChannelFilter.FOLLOWED,
  managed: notes.ChannelFilter.MANAGED,
};

import { useCallback } from "react";
import { api } from "#/lib/api";

export const channelClient = () => api().service(notes.NoteChannelService);

export function useChannels(tab: ChannelTab, query: string, enabled = true) {
  return useInfiniteQuery({
    queryKey: channelKeys.list(tab, query),
    queryFn: ({ pageParam }) =>
      channelClient().listChannels({
        filter: FILTERS[tab],
        query,
        page: { cursor: pageParam, limit: 30 },
      }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
    enabled,
  });
}

export function useChannel(channelId: string) {
  return useQuery({
    queryKey: channelKeys.channel(channelId),
    queryFn: async () => (await channelClient().getChannel({ channelId })).channel ?? null,
    enabled: channelId !== "",
  });
}

export function useChannelTimeline(channelId: string) {
  return useInfiniteQuery({
    queryKey: channelKeys.timeline(channelId),
    queryFn: async ({ pageParam }) => {
      const response = await channelClient().getChannelTimeline({
        channelId,
        page: { cursor: pageParam, limit: 30 },
      });
      return {
        entries: response.entries,
        pinned: response.pinnedNotes,
        nextCursor: response.page?.nextCursor ?? "",
      };
    },
    initialPageParam: "",
    getNextPageParam: (last) => last.nextCursor || undefined,
    enabled: channelId !== "",
  });
}

/** Puts a channel as the server returned it into the cache, and lets the lists load again. */
export function storeChannel(queryClient: QueryClient, channel: notes.NoteChannel): void {
  queryClient.setQueryData(channelKeys.channel(channel.id), channel);
  void queryClient.invalidateQueries({ queryKey: channelKeys.lists });
}

/** After posting into a channel: the channel and its notes load again. */
export function useRefreshChannel(channelId: string) {
  const queryClient = useQueryClient();
  return useCallback(
    () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: channelKeys.channel(channelId) }),
        queryClient.invalidateQueries({ queryKey: channelKeys.timeline(channelId) }),
      ]),
    [queryClient, channelId],
  );
}
