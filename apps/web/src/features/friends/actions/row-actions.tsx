import { type common, identity, type social } from "@tokuly/api";
import { MoreHorizontal } from "lucide-react";
import { useNameOf } from "#/components/identity";
import { Menu } from "#/components/ui/menu";
import { HeaderButton } from "#/components/ui/page";
import { useSlotMenu } from "#/features/engagement";
import { ActionButtons } from "#/features/engagement/action-buttons";
import { useTranslation } from "#/lib/use-translation";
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
  const { t } = useTranslation("common");
  const name = friend.nickname || nameOf({ user });
  const { offers, runs, dialogs } = useFriendActions(
    { user, name, relationship: identity.Relationship.FRIENDS, reach: friend.reach },
    "row",
  );
  return (
    <span className="-me-2 flex shrink-0 items-center">
      <ActionButtons slots={offers.front} runs={runs} />
      <Menu
        title={name}
        actions={useSlotMenu(offers.more, runs)}
        trigger={
          <HeaderButton label={t("profile.more")} tone="soft" data-testid="friend-row-more">
            <MoreHorizontal className="size-5" />
          </HeaderButton>
        }
      />
      {dialogs}
    </span>
  );
}
