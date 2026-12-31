import { type common, identity, type social } from "@tokuly/api";
import { useNameOf } from "#/components/identity";
import { RowMore } from "#/components/ui/row-more";
import { useSlotMenu } from "#/features/engagement";
import { ActionButtons } from "#/features/engagement/action-buttons";
import { useFriendActions } from "./use-friend-actions";

/** At the end of a friend's row in a list: the first thing to do with them, and the rest in a menu. */
export function FriendRowActions({
  friend,
  user,
}: {
  friend: social.Friend;
  user: common.UserSummary;
}) {
  const nameOf = useNameOf();
  const name = friend.nickname || nameOf({ user });
  const { offers, runs, dialogs } = useFriendActions(
    { user, name, relationship: identity.Relationship.FRIENDS, reach: friend.reach },
    "row",
  );
  return (
    <span className="-me-2 flex shrink-0 items-center">
      <ActionButtons slots={offers.front} runs={runs} />
      <RowMore name={name} menu={useSlotMenu(offers.more, runs)} />
      {dialogs}
    </span>
  );
}
