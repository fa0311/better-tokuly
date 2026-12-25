import { useQueryClient } from "@tanstack/react-query";
import type { community } from "@tokuly/api";
import { communityKeys, isFollowable, rereadCommunity } from "@tokuly/core/community";
import { useEffect } from "react";
import { realtime } from "#/lib/realtime";

/**
 * Follows the community's topic while its screen is open: board and
 * calendar events arrive. In effect (first, or again after a gap) its board
 * is read again; removed, banned or closed, the community itself is.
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
      onRevoked: () =>
        void queryClient.invalidateQueries({ queryKey: communityKeys.community(handle) }),
    });
    realtime().start();
    return release;
  }, [communityId, handle, follows, queryClient]);
}
