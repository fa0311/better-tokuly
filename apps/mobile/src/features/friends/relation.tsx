import { useQueryClient } from "@tanstack/react-query";
import { type common, identity, social } from "@tokuly/api";
import {
  followKeys,
  friendKeys,
  friendRequestRefused,
  refreshFollows,
  summaryFromProfile,
} from "@tokuly/core/friends";
import { friendState, profileKeys } from "@tokuly/core/profile";
import { router } from "expo-router";
import { UserPlus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { nameOf } from "#/components/identity";
import { RelationButton } from "#/components/relation-button";
import { toast } from "#/components/toast";
import { conversationClient } from "#/features/chat/data";
import type { Account } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { forgetUser } from "#/seams/forget-user";
import { followClient, friendClient } from "./data";

/**
 * One write as the account that tapped (`asAccount`): `undefined` when another
 * account took over meanwhile, and a refusal said in a toast, unless `answered` takes it.
 */
async function write<T>(
  send: (account: Account) => Promise<T>,
  answered?: (error: unknown) => boolean,
): Promise<T | undefined> {
  try {
    return await asAccount(send);
  } catch (error) {
    if (!answered?.(error)) toast.error(errorMessage(error, { namespace: "friends" }));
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
 * friend's button opens メッセージ and ともだちから削除. Where the server takes no
 * request it leads to what works instead, before the tap if that is known
 * (`mayAsk`) and after it otherwise. Renders nothing for the viewer and across a block.
 */
export function FriendButton({
  user,
  relationship,
  source = social.FriendSource.PROFILE,
  size = "md",
  block,
  mayAsk = true,
}: {
  user: common.UserSummary;
  relationship: identity.Relationship;
  /** Where the request was made, for the server's statistics. */
  source?: social.FriendSource;
  size?: "sm" | "md";
  block?: boolean;
  /** `friendRequestOffered` of their profile. */
  mayAsk?: boolean;
}) {
  const { t } = useTranslation("friends");
  const { colors } = useTheme();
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
  const reread = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: friendKeys.all }),
      queryClient.invalidateQueries({ queryKey: profileKeys.profiles }),
    ]);
  const settle = (to: identity.Relationship) => {
    setOverride({ from: relationship, to });
    return reread();
  };

  const ask = async () => {
    setBusy(true);
    const answer = await write(
      () =>
        friendClient().sendFriendRequest({ target: { case: "userId", value: user.id }, source }),
      (error) => {
        if (!friendRequestRefused(error)) return false;
        showOtherWays();
        return true;
      },
    );
    setBusy(false);
    if (!answer) return;
    toast(
      answer.relationship === identity.Relationship.FRIENDS ? t("toast.accepted") : t("toast.sent"),
    );
    await settle(answer.relationship);
  };

  /** A QR code and an invite link work between people who know each other. */
  const showOtherWays = () =>
    void confirm({
      title: t("otherWays.title"),
      description: t("otherWays.body"),
      confirmLabel: t("otherWays.action"),
      onConfirm: () => router.push("/add-friend"),
    });

  const withdraw = () =>
    void confirm({
      title: t("confirm.withdraw.title"),
      description: t("confirm.withdraw.body", { name: nameOf({ user }) }),
      confirmLabel: t("confirm.withdraw.action"),
      onConfirm: async () => {
        setBusy(true);
        // The profile knows a request is on its way, not its ID: the server finds it by the
        // person, however old it is, and refuses when there is none (it was answered meanwhile).
        const done = await write((account) =>
          account.api.service(social.FriendService).cancelFriendRequest({ toUserId: user.id }),
        );
        setBusy(false);
        // Nothing was withdrawn: the refusal was said, and the profile is read again for what
        // the two are to each other now.
        if (!done) return void reread();
        toast(t("toast.cancelled"));
        await settle(identity.Relationship.NONE);
      },
    });

  const state = friendState(current);
  if (!state || user.deleted) return null;
  if (!mayAsk && current === identity.Relationship.NONE)
    return (
      <Button
        testID="friend-other-ways"
        size={size}
        block={block}
        variant="secondary"
        icon={<UserPlus size={size === "sm" ? 14 : 16} color={colors.ink} />}
        onPress={showOtherWays}
      >
        {t("otherWays.open")}
      </Button>
    );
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
  // Nothing to offer when the server does not take a follow from the viewer (and they follow nobody here yet).
  if (relation && !relation.mayFollow && current === social.FollowState.NONE) return null;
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
