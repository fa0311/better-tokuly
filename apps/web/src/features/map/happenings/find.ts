import type { QueryClient } from "@tanstack/react-query";
import { engagement, feed, moments } from "@tokuly/api";
import { type FoundPost, findPost, type PostClients, standingHeld } from "@tokuly/core/happenings";
import type { PostRef } from "@tokuly/core/map";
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
  findPost(queryClient, postClients, post, standingHeld(queryClient, viewerId));
