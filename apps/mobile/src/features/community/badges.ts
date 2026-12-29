import { waitingInCommunities } from "@tokuly/core/community";
import type { BadgeSources } from "#/seams/badges";
import { useMyCommunities } from "./data";

/** What waits in the person's communities; one query that the realtime listener keeps current. */
function useCommunityBadge(): number {
  return waitingInCommunities(useMyCommunities().communities);
}

export default { community: useCommunityBadge } satisfies BadgeSources;
