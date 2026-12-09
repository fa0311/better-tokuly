import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type common, identity, social } from "@tokuly/api";
import { friendKeys, friendQueries } from "@tokuly/core/friends";
import { profileKeys } from "@tokuly/core/profile";
import { Ban, MessageCircle, UserMinus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { nameOf } from "#/components/identity";
import { RelationButton, type RelationState } from "#/components/relation-button";
import { ConfirmDialog } from "#/components/ui/confirm";
import type { MenuAction } from "#/components/ui/menu";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { forgetBlockedUser, forgetUser } from "#/seams/forget-user";

const friendClient = () => api().service(social.FriendService);

/** A friendship as the shared button's state. */
export function friendState(relationship: identity.Relationship): RelationState | undefined {
  switch (relationship) {
    case identity.Relationship.FRIENDS:
      return "active";
    case identity.Relationship.REQUEST_SENT:
      return "requested";
    case identity.Relationship.NONE:
    case identity.Relationship.REQUEST_RECEIVED:
      return "none";
    default:
      // SELF, BLOCKED, unknown: nothing to offer.
      return undefined;
  }
}

/**
 * ともだちになる / 承認する / 申請中 / ともだち for one person, as a
 * `RelationButton`. Asking sends a request (or accepts theirs); a request on
 * its way can be withdrawn; a friend's button opens メッセージ and
 * ともだちから削除. Renders nothing for the viewer and across a block.
 */
export function FriendButton({
  user,
  relationship,
  source = social.FriendSource.PROFILE,
  size = "md",
  block,
  className,
  onChange,
}: {
  user: common.UserSummary;
  relationship: identity.Relationship;
  /** Where the request was made, for the server's statistics. */
  source?: social.FriendSource;
  size?: "sm" | "md";
  block?: boolean;
  className?: string;
  /** Told the new relationship after a change, before the lists that carry it re-read. */
  onChange?(next: identity.Relationship): void;
}) {
  const { t } = useTranslation("friends");
  const queryClient = useQueryClient();
  // What the last tap made of it, until the lists that carry `relationship` have re-read.
  const [override, setOverride] = useState<{
    from: identity.Relationship;
    to: identity.Relationship;
  }>();
  const current = override?.from === relationship ? override.to : relationship;
  const [withdrawing, setWithdrawing] = useState(false);
  const menu = useFriendMenu(user, current, {
    onChange: (next) => {
      setOverride({ from: relationship, to: next });
      onChange?.(next);
    },
  });
  const settle = (next: identity.Relationship) => {
    setOverride({ from: relationship, to: next });
    onChange?.(next);
    // Not the suggestions: a card someone just asked stays where it is, now 申請中.
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: friendKeys.requests }),
      queryClient.invalidateQueries({ queryKey: friendKeys.lists }),
      queryClient.invalidateQueries({ queryKey: profileKeys.profiles }),
    ]);
  };

  const ask = useMutation({
    mutationFn: () =>
      friendClient().sendFriendRequest({ target: { case: "userId", value: user.id }, source }),
    onSuccess: (response) => {
      toast.success(
        response.relationship === identity.Relationship.FRIENDS
          ? t("toast.accepted")
          : t("toast.sent"),
      );
      return settle(response.relationship);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const withdraw = useMutation({
    mutationFn: async () => {
      // The profile knows a request is on its way, not its ID: the sent ones say.
      const sent = await queryClient.fetchQuery(friendQueries.outgoing(friendClient));
      const request = sent.requests.find((each) => each.to?.id === user.id);
      if (request) await friendClient().cancelFriendRequest({ requestId: request.id });
    },
    onSuccess: () => {
      setWithdrawing(false);
      toast.success(t("toast.cancelled"));
      return settle(identity.Relationship.NONE);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const state = friendState(current);
  if (!state || user.deleted) return null;
  const name = nameOf({ user });
  return (
    <>
      <RelationButton
        kind="friend"
        state={state}
        reverse={current === identity.Relationship.REQUEST_RECEIVED}
        size={size}
        block={block}
        className={className}
        loading={ask.isPending}
        onClick={state === "requested" ? () => setWithdrawing(true) : () => ask.mutate()}
        actions={state === "active" ? [...menu.message, ...menu.remove] : undefined}
        data-testid="friend-button"
      />
      {menu.dialogs}
      <ConfirmDialog
        open={withdrawing}
        onOpenChange={setWithdrawing}
        title={t("confirm.withdraw.title")}
        description={t("confirm.withdraw.body", { name })}
        confirmLabel={t("confirm.withdraw.action")}
        loading={withdraw.isPending}
        onConfirm={() => withdraw.mutate()}
      />
    </>
  );
}

/**
 * What one can do about a person beyond the main button, for a more menu:
 * メッセージ and ともだちから削除 for a friend (`message`, `remove`), ブロック
 * for anyone else but the viewer (`block`); each is empty when it does not apply. Each asks first with
 * `ConfirmDialog`; render `dialogs` once next to the menu.
 */
export function useFriendMenu(
  user: common.UserSummary,
  relationship: identity.Relationship,
  { onChange }: { onChange?(next: identity.Relationship): void } = {},
): {
  message: MenuAction[];
  remove: MenuAction[];
  block: MenuAction[];
  dialogs: ReactNode;
} {
  const { t } = useTranslation("friends");
  const { t: tp } = useTranslation("profile");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [asking, setAsking] = useState<"remove" | "block">();
  const remove = useMutation({
    mutationFn: () => friendClient().removeFriend({ userId: user.id }),
    onSuccess: () => {
      setAsking(undefined);
      // What every feature loaded of theirs leaves the screen.
      forgetUser(queryClient, user.id);
      toast.success(t("toast.removed"));
      onChange?.(identity.Relationship.NONE);
      return queryClient.invalidateQueries({ queryKey: friendKeys.all });
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const block = useMutation({
    mutationFn: () => friendClient().blockUser({ userId: user.id }),
    onSuccess: () => {
      setAsking(undefined);
      forgetBlockedUser(queryClient, user.id);
      toast.success(t("toast.blocked"));
      onChange?.(identity.Relationship.BLOCKED);
      void queryClient.invalidateQueries({ queryKey: ["social"] });
      // Nothing of theirs is left to look at.
      return navigate({ to: "/map" });
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const isFriend = relationship === identity.Relationship.FRIENDS;
  const others =
    relationship !== identity.Relationship.SELF && relationship !== identity.Relationship.BLOCKED;
  const name = nameOf({ user });
  const kind = asking ?? "remove";
  return {
    message: isFriend
      ? [
          {
            label: tp("actions.message"),
            icon: <MessageCircle />,
            onSelect: () => void navigate({ to: "/chat", search: { user: user.id } }),
          },
        ]
      : [],
    remove: isFriend
      ? [
          {
            label: t("actions.remove"),
            icon: <UserMinus />,
            danger: true,
            onSelect: () => setAsking("remove"),
          },
        ]
      : [],
    block: others
      ? [
          {
            label: t("actions.block"),
            icon: <Ban />,
            danger: true,
            onSelect: () => setAsking("block"),
          },
        ]
      : [],
    dialogs: (
      <ConfirmDialog
        open={asking !== undefined}
        onOpenChange={(open) => !open && setAsking(undefined)}
        title={t(`confirm.${kind}.title`)}
        description={t(`confirm.${kind}.body`, { name })}
        confirmLabel={t(`confirm.${kind}.action`)}
        danger
        loading={remove.isPending || block.isPending}
        onConfirm={() => (kind === "remove" ? remove.mutate() : block.mutate())}
      />
    ),
  };
}
