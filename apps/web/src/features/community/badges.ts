import { waitingInCommunities } from "@tokuly/core/community";
import type { BadgeSource } from "#/seams/badges";
import { useSessionStatus } from "#/stores/session";
import { useMyCommunities } from "./api";

/** What waits in the person's communities; one query that the realtime listener keeps current. */
function useCommunityBadge(): number {
  const signedIn = useSessionStatus() === "signedIn";
  return waitingInCommunities(useMyCommunities(signedIn).communities);
}

export default useCommunityBadge satisfies BadgeSource;
