import type { common } from "@tokuly/api";
import { AFTER } from "@tokuly/core/actions";
import { openDirectChat } from "#/features/chat";
import { useNextStep } from "#/features/engagement/next-step";

/**
 * The next step with somebody who has just become a friend, for the toast that says so. `reach` is
 * what they take from the viewer, where the answer carries it: the first message, else the map.
 */
export function useNewFriend() {
  const next = useNextStep(AFTER.friendAccepted);
  return (friend: common.UserSummary | undefined, reach?: common.PersonReach) =>
    friend && next({ friend, reach }, { message: () => void openDirectChat(friend.id) });
}
