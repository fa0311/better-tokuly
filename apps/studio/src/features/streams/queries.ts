import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { liveQueries } from "@tokuly/core/live";
import { videoKeys } from "@tokuly/core/video/keys";
import { channelClient, streamClient } from "#/lib/api";

/** The signed-in person's channels; streams belong to one of them. */
export function useMyChannels() {
  return useQuery({
    queryKey: videoKeys.myChannels,
    queryFn: async () => (await channelClient().listMyChannels({})).channels,
    staleTime: 60_000,
  });
}

/** A channel's streams, newest first: what is coming and on air, then what is over. */
export function useChannelStreams(channelId: string) {
  return useInfiniteQuery(liveQueries.channelStreams(streamClient, channelId));
}

/** A stream page as its owner sees it (`null` once it is gone). Kept current by the room. */
export function useStream(streamId: string) {
  return useQuery({ ...liveQueries.stream(streamClient, streamId), enabled: streamId !== "" });
}
