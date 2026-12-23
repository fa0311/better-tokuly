import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type common, identity, social } from "@tokuly/api";
import { friendKeys, friendRequestRefused } from "@tokuly/core/friends";
import { friendState, profileKeys } from "@tokuly/core/profile";
import { Ban, MessageCircle, UserMinus, UserPlus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { nameOf } from "#/components/identity";
import { RelationButton } from "#/components/relation-button";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import type { MenuAction } from "#/components/ui/menu";
import { requestAnswered } from "#/lib/announced";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useUntilReread } from "#/lib/until-reread";
import { useTranslation } from "#/lib/use-translation";
import { forgetBlockedUser, forgetUser } from "#/seams/forget-user";

const friendClient = () => api().service(social.FriendService);

/**
 * ともだちになる / 承認する / 申請中 / ともだち for one person, as a
 * `RelationButton`. Asking sends a request (or accepts theirs); a request on
 * its way can be withdrawn; a friend's button opens メッセージ and
 * ともだちから削除. Where the server takes no request it leads to what works
 * instead, before the tap if that is known (`mayAsk`) and after it otherwise.
 * Renders nothing for the viewer and across a block.
 */
export function FriendButton({
  user,
  relationship,
  source = social.FriendSource.PROFILE,
  size = "md",
  block,
  className,
  mayAsk = true,
  onChange,
}: {
  user: common.UserSummary;
  relationship: identity.Relationship;
  /** Where the request was made, for the server's statistics. */
  source?: social.FriendSource;
  size?: "sm" | "md";
  block?: boolean;
  className?: string;
  /** `friendRequestOffered` of their profile. */
  mayAsk?: boolean;
  /** Told the new relationship after a change, before the lists that carry it re-read. */
  onChange?(next: identity.Relationship): void;
}) {
  const { t } = useTranslation("friends");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  // What the last tap made of it, until the lists that carry `relationship` have re-read.
  const [current, setCurrent] = useUntilReread(relationship);
  const [withdrawing, setWithdrawing] = useState(false);
  const [otherWays, setOtherWays] = useState(false);
  const menu = useFriendMenu(user, current, {
    onChange: (next) => {
      setCurrent(next);
      onChange?.(next);
    },
  });
  const settle = (next: identity.Relationship) => {
    setCurrent(next);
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
      requestAnswered("friend", user.id);
      toast.success(
        response.relationship === identity.Relationship.FRIENDS
          ? t("toast.accepted")
          : t("toast.sent"),
      );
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
      toast.success(t("toast.cancelled"));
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
  const askable = mayAsk || current !== identity.Relationship.NONE;
  return (
    <>
      {askable ? (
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
      ) : (
        <Button
          size={size}
          block={block}
          variant="secondary"
          className={className}
          icon={<UserPlus className="size-4" />}
          onClick={() => setOtherWays(true)}
          data-testid="friend-other-ways"
        >
          {t("otherWays.open")}
        </Button>
      )}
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
