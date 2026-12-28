import { useQueryClient } from "@tanstack/react-query";
import type { community } from "@tokuly/api";
import { communityLeft, isFollowable, rereadCommunity } from "@tokuly/core/community";
import { useEffect } from "react";
import { realtime } from "#/lib/realtime";

/**
 * Follows the community's topic while a page of it, or of one of its plans, is
 * open: what happens on its boards and to its plans arrives. In effect (first,
 * or again after a gap) they are read again.
 */
export function useCommunityTopic(c: community.Community | null | undefined) {
  const queryClient = useQueryClient();
  const communityId = c?.id;
  const handle = c?.handle ?? "";
  const follows = isFollowable(c);
  useEffect(() => {
    if (!communityId || !follows) return;
    const { release } = realtime().subscribe(`community:${communityId}`, {
      onSubscribed: () => void rereadCommunity(queryClient, communityId),
      onRevoked: () => communityLeft(queryClient, { id: communityId, handle }),
    });
    realtime().start();
    return release;
  }, [communityId, handle, follows, queryClient]);
}
