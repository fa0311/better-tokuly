import type { common, geo } from "@tokuly/api";
import { ghostRuleFor } from "@tokuly/core/map";
import { Dialog } from "#/components/ui/dialog";
import { StartTogether } from "#/features/create/start-together";
import { CreateAlertDialog } from "#/features/map/create-alert";
import { useGhostSettings, useNow } from "#/features/map/data";
import { GhostQuickPick } from "#/features/map/friend-sheet";
import { ReactionBar } from "#/features/map/reaction-bar";
import { StartTripDialog } from "#/features/map/trips";
import { useTranslation } from "#/lib/use-translation";

/** The actions on a friend that ask something first, in a dialog over the page. */
export type AskedAction = "wayThere" | "hangout" | "alert" | "react" | "ghost";

export interface FriendDialogProps {
  action: AskedAction;
  open: boolean;
  onOpenChange(open: boolean): void;
  user: common.UserSummary;
  /** What the friend is called here. */
  name: string;
  /** How to get there, chosen before (the card's travel times). */
  mode?: geo.TravelMode;
  /** A trip to them has begun; without it the map's list of trips opens. */
  onTripStarted?(): void;
}

/** The dialog of one action, the friend filled in. */
export default function FriendDialog({
  action,
  open,
  onOpenChange,
  user,
  name,
  mode,
  onTripStarted,
}: FriendDialogProps) {
  const dialog = { open, onOpenChange };
  switch (action) {
    case "wayThere":
      return (
        <StartTripDialog
          {...dialog}
          destination={{ target: { case: "userId", value: user.id }, name }}
          initialMode={mode}
          onStarted={onTripStarted}
        />
      );
    case "hangout":
      return (
        <StartTogether
          starting={open ? { kind: "hangout", invited: [user] } : undefined}
          onOpenChange={onOpenChange}
        />
      );
    case "alert":
      return <CreateAlertDialog {...dialog} subjectId={user.id} />;
    case "react":
      return <ReactDialog {...dialog} user={user} />;
    case "ghost":
      return <GhostDialog {...dialog} user={user} name={name} />;
  }
}

type Shown = Pick<FriendDialogProps, "open" | "onOpenChange" | "user">;

/** The map card's bar of things to throw at their pin, for the screens without a card. */
function ReactDialog({ user, ...dialog }: Shown) {
  const { t } = useTranslation("map");
  return (
    <Dialog {...dialog} title={t("reactions.title")}>
      <ReactionBar userIds={[user.id]} />
    </Dialog>
  );
}

function GhostDialog({ user, name, ...dialog }: Shown & { name: string }) {
  const { t } = useTranslation("map");
  const { data } = useGhostSettings();
  const now = useNow(30_000);
  return (
    <Dialog {...dialog} title={t("ghost.forThisFriend", { name })}>
      <GhostQuickPick userIds={[user.id]} current={ghostRuleFor(data, user.id, now)} />
    </Dialog>
  );
}
