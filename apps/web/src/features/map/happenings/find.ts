import type { QueryClient } from "@tanstack/react-query";
import { engagement, feed, type live, moments, type notes } from "@tokuly/api";
import { type FoundPost, findPost, type PostClients } from "@tokuly/core/happenings";
import { liveKeys } from "@tokuly/core/live";
import type { PostRef } from "@tokuly/core/map";
import { storyKeys } from "@tokuly/core/stories";
import { api } from "#/lib/api";

export const postClients: PostClients = {
  engagement: () => api().service(engagement.EngagementService),
  happenings: () => api().service(feed.HappeningService),
  moments: () => api().service(moments.MomentService),
};

/** The post a link to the map is about, as this viewer's map has it (`findPost`). */
export const findPostHere = (
  queryClient: QueryClient,
  post: PostRef,
  viewerId: string,
): Promise<FoundPost | null> =>
  findPost(queryClient, postClients, post, {
    viewerId,
    streams: queryClient.getQueryData<live.StreamSummary[]>(liveKeys.friends) ?? [],
    reels: queryClient.getQueryData<notes.StoryReel[]>(storyKeys.tray) ?? [],
  });
