import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { beingPrepared, type live, video } from "@tokuly/api";
import { videoQueries } from "@tokuly/core/video";
import { api } from "#/lib/api";
import { useGuest } from "#/stores/session";
import type { ReadAgain } from "./player/engine";

/** Keys, cache edits and paging are `@tokuly/core/video`; this file wires them to the web's API client. */
export { nextCursor } from "@tokuly/core/query";
export {
  patchVideoEverywhere,
  removeVideoEverywhere,
  storeVideo,
  videoKeys,
} from "@tokuly/core/video";

export const channelClient = () => api().service(video.ChannelService);
export const videoClient = () => api().service(video.VideoService);
export const playbackClient = () => api().service(video.PlaybackService);
export const playlistClient = () => api().service(video.PlaylistService);
export const feedClient = () => api().service(video.VideoFeedService);
export const partyClient = () => api().service(video.WatchPartyService);
export const analyticsClient = () => api().service(video.StudioAnalyticsService);

/** The signed-in person's channels (default first) and how many they may have. */
export function useMyChannels() {
  const guest = useGuest();
  return useQuery({ ...videoQueries.myChannels(channelClient), enabled: !guest });
}

/**
 * A video as the watch page and the studio editor show it. `videoId` is the UUID or the short ID;
 * empty while there is none. One that is being prepared comes by itself once it is
 * (`videoQueries.prepared`), without leaving the page that says so meanwhile.
 */
export function useVideo(videoId: string) {
  const query = useQuery(videoQueries.video(videoClient, videoId));
  useQuery({
    ...videoQueries.prepared(videoClient, videoId),
    enabled: beingPrepared(query.error),
  });
  return query;
}

/** Reads a video or a clip again for a player that could not go on (`VideoPlayer`'s `readAgain`). */
export function playbackAgain(
  query: Pick<UseQueryResult<Pick<video.Video | live.Clip, "playback"> | null>, "refetch">,
): ReadAgain {
  return async () => (await query.refetch({ throwOnError: true })).data?.playback;
}
