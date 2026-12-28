import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type common, identity, social } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { friendKeys, friendRequestRefused } from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { friendState, profileKeys } from "@tokuly/core/profile";
import { Ban, MessageCircle, UserMinus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { RelationButton } from "#/components/relation-button";
import { ConfirmDialog } from "#/components/ui/confirm";
import type { MenuAction } from "#/components/ui/menu";
import { requestAnswered } from "#/lib/announced";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useUntilReread } from "#/lib/until-reread";
import { useTranslation } from "#/lib/use-translation";
import { forgetBlockedUser, forgetUser } from "#/seams/forget-user";
import { relationChanged } from "#/seams/relation-changed";
import { useNewFriend } from "./new-friend";

const friendClient = () => api().service(social.FriendService);

/**
 * ともだちになる / 承認する / 申請中 / ともだち for one person, as a
 * `RelationButton`. Asking sends a request (or accepts theirs); a request on
 * its way can be withdrawn; a friend's button opens メッセージ (where they take
 * messages) and ともだちから削除. Where the server takes no request, the tap leads to what works
 * instead. Renders nothing for the viewer and across a block.
 */
export function FriendButton({
  user,
  relationship,
  reach,
  source = social.FriendSource.PROFILE,
  size = "md",
  block,
  className,
  onChange,
}: {
  user: common.UserSummary;
  relationship: identity.Relationship;
  /** What they take from the viewer, where the answer that shows them says it (`FriendAbout.reach`). */
  reach?: common.PersonReach;
  /** Where the request was made, for the server's statistics. */
  source?: social.FriendSource;
  size?: "sm" | "md";
  block?: boolean;
  className?: string;
  /** Told the new relationship after a change, before the lists that carry it re-read. */
  onChange?(next: identity.Relationship): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("friends");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  // What the last tap made of it, until the lists that carry `relationship` have re-read.
  const [current, setCurrent] = useUntilReread(relationship);
  const [withdrawing, setWithdrawing] = useState(false);
  const [otherWays, setOtherWays] = useState(false);
  const menu = useFriendMenu(user, current, {
    reach,
    onChange: (next) => {
      setCurrent(next);
      onChange?.(next);
    },
  });
  const settle = (next: identity.Relationship) => {
    setCurrent(next);
    onChange?.(next);
    if (next === identity.Relationship.FRIENDS) relationChanged(queryClient);
    // Not the suggestions: a card someone just asked stays where it is, now 申請中.
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: friendKeys.requests }),
      queryClient.invalidateQueries({ queryKey: friendKeys.lists }),
      queryClient.invalidateQueries({ queryKey: profileKeys.profiles }),
    ]);
  };

  const next = useNewFriend();
  const ask = useMutation({
    mutationFn: () =>
      friendClient().sendFriendRequest({ target: { case: "userId", value: user.id }, source }),
    onSuccess: (response) => {
      requestAnswered("friend", user.id);
      if (response.relationship === identity.Relationship.FRIENDS)
        say(FRIENDS_ANSWERS, "friends:toast.accepted", {}, { ...next(user, reach) });
      else say(FRIENDS_ANSWERS, "friends:toast.sent");
      return settle(response.relationship);
    },
    onError: (error) =>
      friendRequestRefused(error) ? setOtherWays(true) : toast.error(errorMessage(error)),
  });
  const withdraw = useMutation({
    // The profile knows a request is on its way, not its ID: the server finds it by the person,
    // however old it is, and refuses when there is none (it was answered meanwhile).
    mutationFn: () => friendClient().cancelFriendRequest({ toUserId: user.id }),
    onSuccess: () => {
      setWithdrawing(false);
      say(FRIENDS_ANSWERS, "friends:toast.cancelled");
      return settle(identity.Relationship.NONE);
    },
    onError: (error) => {
      setWithdrawing(false);
      toast.error(errorMessage(error));
      // Nothing was withdrawn: what the two are to each other now is read again.
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: friendKeys.requests }),
        queryClient.invalidateQueries({ queryKey: friendKeys.lists }),
        queryClient.invalidateQueries({ queryKey: profileKeys.profiles }),
      ]);
    },
  });

  const state = friendState(current);
  if (!state || user.deleted) return null;
  const name = nameOf({ user });
  return (
    <>
      <RelationButton
        kind="friend"
        about={nameOf({ user })}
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
      {/* A QR code and an invite link work between people who know each other. */}
      <ConfirmDialog
        open={otherWays}
        onOpenChange={setOtherWays}
        title={t("otherWays.title")}
        description={t("otherWays.body")}
        confirmLabel={t("otherWays.action")}
        onConfirm={() => {
          setOtherWays(false);
          void navigate({ to: "/friends", search: { tab: "invite" } });
        }}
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
 * メッセージ (where `reach` says they take one) and ともだちから削除 for a friend (`message`, `remove`), ブロック
 * for anyone else but the viewer (`block`); each is empty when it does not apply. Each asks first with
 * `ConfirmDialog`; render `dialogs` once next to the menu.
 */
export function useFriendMenu(
  user: common.UserSummary,
  relationship: identity.Relationship,
  {
    reach,
    onChange,
  }: { reach?: common.PersonReach; onChange?(next: identity.Relationship): void } = {},
): {
  message: MenuAction[];
  remove: MenuAction[];
  block: MenuAction[];
  dialogs: ReactNode;
} {
  const nameOf = useNameOf();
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
      say(FRIENDS_ANSWERS, "friends:toast.removed");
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
      say(FRIENDS_ANSWERS, "friends:toast.blocked");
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
    message:
      isFriend && messageTo(user, reach, "web")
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
