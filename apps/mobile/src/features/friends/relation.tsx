import { useQueryClient } from "@tanstack/react-query";
import { type common, identity, social } from "@tokuly/api";
import {
  followKeys,
  friendKeys,
  friendQueries,
  refreshFollows,
  summaryFromProfile,
} from "@tokuly/core/friends";
import { profileKeys } from "@tokuly/core/profile";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { SheetAction } from "#/components/action-sheet";
import { confirm } from "#/components/confirm";
import { nameOf } from "#/components/identity";
import { RelationButton, type RelationState } from "#/components/relation-button";
import { toast } from "#/components/toast";
import { conversationClient } from "#/features/chat/data";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { forgetUser } from "#/seams/forget-user";
import { followClient, friendClient } from "./data";

/** A friendship as the shared button's state; nothing for the viewer and across a block. */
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
      return undefined;
  }
}

/**
 * One write as the account that tapped (`asAccount`): `undefined` when another
 * account took over meanwhile, and a refusal said in a toast.
 */
async function write<T>(send: () => Promise<T>): Promise<T | undefined> {
  try {
    return await asAccount(send);
  } catch (error) {
    toast.error(errorMessage(error, { namespace: "friends" }));
    return undefined;
  }
}

/** Opens the direct conversation with a friend. */
export async function messageFriend(userId: string) {
  const answer = await write(() => conversationClient().openDirect({ userId }));
  if (answer?.conversation) router.push(`/chat/${answer.conversation.id}`);
}

/**
 * ともだちになる / 承認する / 申請中 / ともだち for one person, as a
 * `RelationButton` (the web's `FriendButton`). Asking sends a request (or
 * accepts theirs); a request on its way can be withdrawn, asked first; a
 * friend's button opens メッセージ and ともだちから削除. Renders nothing for the
 * viewer and across a block.
 */
export function FriendButton({
  user,
  relationship,
  source = social.FriendSource.PROFILE,
  size = "md",
  block,
}: {
  user: common.UserSummary;
  relationship: identity.Relationship;
  /** Where the request was made, for the server's statistics. */
  source?: social.FriendSource;
  size?: "sm" | "md";
  block?: boolean;
}) {
  const { t } = useTranslation("friends");
  const queryClient = useQueryClient();
  // What the last tap made of it, until the profile that carries `relationship` has re-read.
  const [override, setOverride] = useState<{
    from: identity.Relationship;
    to: identity.Relationship;
  }>();
  const current = override?.from === relationship ? override.to : relationship;
  const [busy, setBusy] = useState(false);
  const menu = useFriendMenu(user, current, {
    onChange: (to) => setOverride({ from: relationship, to }),
  });
  const settle = (to: identity.Relationship) => {
    setOverride({ from: relationship, to });
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: friendKeys.all }),
      queryClient.invalidateQueries({ queryKey: profileKeys.profiles }),
    ]);
  };

  const ask = async () => {
    setBusy(true);
    const answer = await write(() =>
      friendClient().sendFriendRequest({ target: { case: "userId", value: user.id }, source }),
    );
    setBusy(false);
    if (!answer) return;
    toast(
      answer.relationship === identity.Relationship.FRIENDS ? t("toast.accepted") : t("toast.sent"),
    );
    await settle(answer.relationship);
  };

  const withdraw = () =>
    void confirm({
      title: t("confirm.withdraw.title"),
      description: t("confirm.withdraw.body", { name: nameOf({ user }) }),
      confirmLabel: t("confirm.withdraw.action"),
      onConfirm: async () => {
        setBusy(true);
        const done = await write(async () => {
          // The profile knows a request is on its way, not its ID: the sent ones say.
          const sent = await queryClient.fetchQuery(friendQueries.outgoing(friendClient));
          const request = sent.requests.find((each) => each.to?.id === user.id);
          if (request) await friendClient().cancelFriendRequest({ requestId: request.id });
          return true;
        });
        setBusy(false);
        if (!done) return;
        toast(t("toast.cancelled"));
        await settle(identity.Relationship.NONE);
      },
    });

  const state = friendState(current);
  if (!state || user.deleted) return null;
  return (
    <RelationButton
      testID="friend-button"
      kind="friend"
      state={state}
      reverse={current === identity.Relationship.REQUEST_RECEIVED}
      size={size}
      block={block}
      loading={busy}
      onPress={state === "requested" ? withdraw : () => void ask()}
      actions={state === "active" ? [...menu.message, ...menu.remove] : undefined}
      actionsTitle={nameOf({ user })}
    />
  );
}

/**
 * What one can do about a person beyond the main button, for a more sheet:
 * メッセージ and ともだちから削除 for a friend (`message`, `remove`), ブロック for
 * anyone else but the viewer (`block`); each is empty when it does not apply,
 * and each danger is asked first with `confirm`.
 */
export function useFriendMenu(
  user: common.UserSummary,
  relationship: identity.Relationship,
  { onChange }: { onChange?(next: identity.Relationship): void } = {},
): { message: SheetAction[]; remove: SheetAction[]; block: SheetAction[] } {
  const { t } = useTranslation("friends");
  const { t: tp } = useTranslation("profile");
  const queryClient = useQueryClient();
  const name = nameOf({ user });
  const isFriend = relationship === identity.Relationship.FRIENDS;
  const others =
    relationship !== identity.Relationship.SELF && relationship !== identity.Relationship.BLOCKED;

  const remove = () =>
    void confirm({
      title: t("confirm.remove.title"),
      description: t("confirm.remove.body", { name }),
      confirmLabel: t("confirm.remove.action"),
      danger: true,
      onConfirm: async () => {
        if (!(await write(() => friendClient().removeFriend({ userId: user.id })))) return;
        // What every feature loaded of theirs leaves the screen.
        forgetUser(queryClient, user.id);
        toast(t("toast.removed"));
        onChange?.(identity.Relationship.NONE);
        await queryClient.invalidateQueries({ queryKey: friendKeys.all });
      },
    });

  const blockUser = () =>
    void confirm({
      title: t("confirm.block.title"),
      description: t("confirm.block.body", { name }),
      confirmLabel: t("confirm.block.action"),
      danger: true,
      onConfirm: async () => {
        if (!(await write(() => friendClient().blockUser({ userId: user.id })))) return;
        forgetUser(queryClient, user.id);
        toast(t("toast.blocked"));
        onChange?.(identity.Relationship.BLOCKED);
        void queryClient.invalidateQueries({ queryKey: friendKeys.all });
        void queryClient.invalidateQueries({ queryKey: followKeys.all });
        // Nothing of theirs is left to look at.
        router.replace("/");
      },
    });

  return {
    message: isFriend
      ? [
          {
            key: "message",
            label: tp("actions.message"),
            onPress: () => void messageFriend(user.id),
          },
        ]
      : [],
    remove: isFriend
      ? [{ key: "remove", label: t("actions.remove"), destructive: true, onPress: remove }]
      : [],
    block: others
      ? [{ key: "block", label: t("actions.block"), destructive: true, onPress: blockUser }]
      : [],
  };
}

/**
 * フォロー / フォローバック / 申請中 / フォロー中 / 相互フォロー for one person,
 * as the web's `FollowButton`: on a profile (quiet beside the main action) and
 * in a row of a list. A request on its way is taken back after asking; a
 * follow that holds opens フォローをやめる. Nothing for the viewer themselves.
 */
export function FollowButton({
  user,
  relation,
  quiet,
  size,
  testID = "follow-button",
}: {
  user: common.UserSummary;
  relation: social.FollowRelation | undefined;
  quiet?: boolean;
  size?: "sm" | "md";
  testID?: string;
}) {
  const { t } = useTranslation("follows");
  const queryClient = useQueryClient();
  const shown = relation?.following ?? social.FollowState.NONE;
  const [override, setOverride] = useState<{ from: social.FollowState; to: social.FollowState }>();
  const [busy, setBusy] = useState(false);
  if (relation?.self) return null;
  const current = override?.from === shown ? override.to : shown;
  const followsYou = Boolean(relation?.followsYou);
  const name = nameOf({ user });

  const follow = async () => {
    setBusy(true);
    const answer = await write(() =>
      followClient().follow({ target: { case: "userId", value: user.id } }),
    );
    setBusy(false);
    if (!answer) return;
    setOverride({ from: shown, to: answer.state });
    toast(
      answer.state === social.FollowState.REQUESTED
        ? t("toast.requested", { name })
        : t("toast.followed", { name }),
    );
    await refreshFollows(queryClient);
  };
  const unfollow = async (withdrawn: boolean) => {
    setBusy(true);
    const done = await write(() => followClient().unfollow({ userId: user.id }));
    setBusy(false);
    if (!done) return;
    setOverride({ from: shown, to: social.FollowState.NONE });
    toast(withdrawn ? t("toast.withdrawn") : t("toast.unfollowed"));
    await refreshFollows(queryClient);
  };

  const following = current === social.FollowState.FOLLOWING;
  const requested = current === social.FollowState.REQUESTED;
  return (
    <RelationButton
      testID={testID}
      kind="follow"
      quiet={quiet}
      size={size}
      state={following ? (followsYou ? "mutual" : "active") : requested ? "requested" : "none"}
      reverse={followsYou}
      loading={busy}
      onPress={
        requested
          ? () =>
              void confirm({
                title: t("withdraw.title"),
                description: t("withdraw.body", { name }),
                confirmLabel: t("withdraw.confirm"),
                onConfirm: () => void unfollow(true),
              })
          : following
            ? undefined
            : () => void follow()
      }
      actions={
        following
          ? [
              {
                key: "unfollow",
                label: t("sheet.unfollow"),
                destructive: true,
                onPress: () => void unfollow(false),
              },
            ]
          : undefined
      }
      actionsTitle={t("sheet.title", { name })}
    />
  );
}

/** The follow button of a profile, quiet beside the main action (the web's `ProfileFollowButton`). */
export function ProfileFollowButton({ profile }: { profile: identity.Profile }) {
  const summary = summaryFromProfile(profile);
  if (!profile.user || !summary) return null;
  return <FollowButton user={profile.user} relation={summary.relation} quiet />;
}
