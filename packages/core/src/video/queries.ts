import type { video } from "@tokuly/api";
import type { HandleCheck } from "../profile/rules";
import { type ClientSource, nextCursor } from "../query";
import { videoKeys } from "./keys";

type Channels = ClientSource<typeof video.ChannelService>;
type Playlists = ClientSource<typeof video.PlaylistService>;

/** Query options of videos, channels and playlists. Each app puts its hooks and API client around them. */
export const videoQueries = {
  /** A video as its watch page and the studio show it. `videoId` is the UUID or the short ID; empty while there is none. */
  video: (client: ClientSource<typeof video.VideoService>, videoId: string) => ({
    queryKey: videoKeys.video(videoId),
    queryFn: async () => (await client().getVideo({ videoId })).video as video.Video,
    enabled: videoId !== "",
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
