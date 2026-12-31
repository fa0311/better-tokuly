import type { QueryClient } from "@tanstack/query-core";
import { beingPrepared, errorReason, type video } from "@tokuly/api";
import type { HandleCheck } from "../profile/rules";
import { type ClientSource, nextCursor } from "../query";
import { videoKeys } from "./keys";

type Channels = ClientSource<typeof video.ChannelService>;
type Playlists = ClientSource<typeof video.PlaylistService>;

/** How often a video that is being prepared is asked for again. */
const PREPARED_EVERY_MS = 8000;

/** Query options of videos, channels and playlists. Each app puts its hooks and API client around them. */
export const videoQueries = {
  /** A video as its watch page and the studio show it. `videoId` is the UUID or the short ID; empty while there is none. */
  video: (client: ClientSource<typeof video.VideoService>, videoId: string) => ({
    queryKey: videoKeys.video(videoId),
    queryFn: async () => (await client().getVideo({ videoId })).video as video.Video,
    enabled: videoId !== "",
  }),

  /**
   * Beside `video` while that is refused because the video is being prepared (`beingPrepared`): asks
   * again until it is there, since its owner alone is told by a push, and then puts it into the page
   * that waits. `true` once there is nothing left to wait for.
   */
  prepared: (client: ClientSource<typeof video.VideoService>, videoId: string) => ({
    queryKey: videoKeys.prepared(videoId),
    queryFn: async ({ client: queryClient }: { client: QueryClient }) => {
      const queryKey = videoKeys.video(videoId);
      try {
        queryClient.setQueryData(queryKey, (await client().getVideo({ videoId })).video);
      } catch (error) {
        if (beingPrepared(error)) return false;
        if (!errorReason(error)) throw error;
        // It is not to come: the page reads that for itself.
        void queryClient.invalidateQueries({ queryKey });
      }
      return true;
    },
    refetchInterval: (query: { state: { data?: boolean } }) =>
      query.state.data ? (false as const) : PREPARED_EVERY_MS,
    staleTime: 0,
    gcTime: 0,
  }),

  /** The signed-in person's channels (the main one first) and how many they may have. */
  myChannels: (client: Channels) => ({
    queryKey: videoKeys.myChannels,
    queryFn: () => client().listMyChannels({}),
    staleTime: 60_000,
  }),

  /** A channel page by handle (or ID): its header and the sections of its home. */
  channelPage: (client: Channels, handle: string) => ({
    queryKey: videoKeys.channel(handle),
    queryFn: () => client().getChannelPage({ channelId: handle }),
    enabled: handle !== "",
  }),

  /** The caller's playlists, built-in ones first; with `containsVideoId`, which of them hold it. */
  myPlaylists: (client: Playlists, containsVideoId = "") => ({
    queryKey: videoKeys.myPlaylists(containsVideoId),
    queryFn: async () => (await client().listMyPlaylists({ containsVideoId })).playlists,
  }),

  /** The videos of a playlist, in its order; nothing is read while there is no playlist. */
  playlistItems: (client: Playlists, playlistId = "") => ({
    queryKey: videoKeys.playlistItems(playlistId),
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listPlaylistItems({ playlistId, page: { limit: 50, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled: playlistId !== "",
  }),

  /** What the invite link of a watch party shows before joining: the video, who hosts, how many are in. */
  partyPreview: (client: ClientSource<typeof video.WatchPartyService>, code: string) => ({
    queryKey: videoKeys.partyPreview(code),
    queryFn: () => client().previewParty({ code }),
    retry: false,
  }),
};

/** Whether a channel may take a handle. */
export const channelHandleCheck =
  (client: Channels): HandleCheck =>
  async (handle, signal) => {
    const { available, reason } = await client().checkChannelHandle({ handle }, { signal });
    return available ? undefined : reason || "HANDLE_INVALID";
  };
