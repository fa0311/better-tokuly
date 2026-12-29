import type { BadgeSource } from "#/seams/badges";
import { useInvitations } from "./hangout/data";

/** What waits for an answer in the rooms area: invitations to hangouts not answered yet. */
function useSpacesBadge(): number {
  return useInvitations().data?.length ?? 0;
}

export default useSpacesBadge satisfies BadgeSource;
