import type { QueryClient } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import { type FoundPost, findPost, type PostClients, standingHeld } from "@tokuly/core/happenings";
import type { PostRef } from "@tokuly/core/map";
import { engagementClient } from "#/features/engagement/data";
import { momentClient } from "#/features/moments/data";
import { api } from "#/lib/api";

export const postClients: PostClients = {
  engagement: engagementClient,
  happenings: () => api().service(feed.HappeningService),
  moments: momentClient,
};

/** The post a link to the map is about, as this viewer's map has it (`findPost`). */
export const findPostHere = (
  queryClient: QueryClient,
  post: PostRef,
  viewerId: string,
): Promise<FoundPost | null> =>
  findPost(queryClient, postClients, post, standingHeld(queryClient, viewerId));
