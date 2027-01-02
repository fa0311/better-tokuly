import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { chat, type common, fromDate, media } from "@tokuly/api";
import { AFTER, REFUSED } from "@tokuly/core/actions";
import {
  canAdd,
  canInvite,
  chatKeys,
  groupInviteQueries,
  hasRooms,
  isAnonymous,
  isGroup,
  isMuted,
  isNamedGroup,
  isSecret,
  isSilenced,
  manages,
  memberLimitOf,
  mentionNameOf,
  peerOf,
  personId,
  putAnswer,
  type Shown,
  seesMembers,
  viewerShown,
} from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { GROUP_NAME_MAX, groupNameRule, RENAME_FIELD_OF_REASON } from "@tokuly/core/chat/rules";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import {
  Camera,
  Check,
  Crown,
  EyeOff,
  Images,
  Link2,
  LogOut,
  MessageCircle,
  MessageCircleOff,
  Pencil,
  Pin,
  Search,
  Shield,
  ShieldOff,
  Trash2,
  UserMinus,
  UserPlus,
  UserRound,
  UserRoundCheck,
  UserRoundX,
  X,
} from "lucide-react-native";
import { type ReactNode, useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { BackHandler, Pressable, Text, View } from "react-native";
import * as v from "valibot";
import type { SheetAction } from "#/components/action-sheet";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { confirm } from "#/components/confirm";
import { savedWhole, showRefusal, submitForm, useAppForm, useSubmitting } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { HeldBack, HeldScope } from "#/components/held";
import { IconButton } from "#/components/icon-button";
import {
  profileHref,
  UserFace,
  UserHandle,
  UserName,
  UserRow,
  useIdentity,
  useNameOf,
} from "#/components/identity";
import { useUnsavedGuard } from "#/components/leave-guard";
import { LoadMore } from "#/components/load-more";
import { Gone, NotRead, notRead, Page, Row, Section } from "#/components/page";
import { FieldRow } from "#/components/text-field";
import { toast } from "#/components/toast";
import { EmojiPicker } from "#/features/emoji/picker";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { useJustMade, useNextStep } from "#/features/engagement/next-step";
import { useAddMedia } from "#/features/media/add-media";
import { usePictureUpload } from "#/features/media/picture-upload";
import type { LocalMedia } from "#/features/media/posts";
import { openTab } from "#/features/navigation/tabs-under";
import type { Account } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { AVATAR_FRAME } from "#/features/settings/profile-image";
import { useGroupCalls, useInvitations, useVoiceRoom } from "#/features/spaces/data";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useConversationActions } from "./actions";
import { AnonymousGroupSettings, ShownAs, SilenceSheet } from "./anonymous-group";
import { InviteBotRow } from "./bot";
import { BotInstructionsSection } from "./bot-instructions";
import { type ConversationDialog, ConversationDialogs } from "./conversation-dialogs";
import { ConversationAvatar } from "./conversation-row";
import { conversationClient, inviteClient, useCapabilities, useConversation, useWho } from "./data";
import { DisappearingSection } from "./disappearing";
import { useGroupActions } from "./group-actions";
import { GroupInvitation } from "./group-invitation";
import { GroupRoomFoot, GroupRooms } from "./group-room";
import { GroupSettings } from "./group-settings";
import { useGroupInvites } from "./invites";
import { useMembers } from "./members";
import { useCalled } from "./secret/held";
import { afterMembersChanged, secretTalks } from "./secret/talk";
import { useTitleOf } from "./text";

/**
 * Everything about a conversation itself, as the web's info panel: who it is
 * with, the viewer's preferences for it, and for a group its name, icon and
 * members with their roles; then hiding and leaving.
 */
export function ConversationInfoScreen({ conversationId }: { conversationId: string }) {
  const me = useMe()?.user;
  const conversation = useConversation(conversationId);
  // Asked into a group and not in it yet, the person sees who asks.
  const invitations = useInvitations();
  const invitation = invitations.data?.find((asked) => asked.conversationId === conversationId);
  if (!me) return null;
  if (!conversation.data && invitation) return <GroupInvitation invitation={invitation} />;
  if (!conversation.data)
    return notRead(conversation) || notRead(invitations) ? (
      <NotRead query={[conversation, invitations]} namespace="chat" />
    ) : (
      <Gone />
    );
  return <Info conversation={conversation.data} account={me} />;
}

function Info({
  conversation,
  account,
}: {
  conversation: chat.Conversation;
  /** The viewer's account; the others here may see a persona. */
  account: common.UserSummary;
}) {
  const me = viewerShown(conversation, account, useWho(conversation.id));
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const actions = useConversationActions();
  const [dialog, setDialog] = useState<ConversationDialog>(null);
  const viewer = conversation.viewer;
  const group = isGroup(conversation);
  const accepted = viewer?.requestState === chat.RequestState.ACCEPTED;
  const openPanel = (panel: "search" | "pins" | "media") =>
    router.push({ pathname: `/chat/[id]/${panel}`, params: { id: conversation.id } });

  return (
    <Page
      testID="conversation-info"
      foot={
        accepted && hasRooms(conversation) ? (
          <GroupRoomFoot conversation={conversation} />
        ) : undefined
      }
    >
      <HeldScope>
        {group ? (
          <GroupIdentity conversation={conversation} me={me} />
        ) : (
          <PeerIdentity conversation={conversation} myId={me.id} />
        )}

        {group && <GroupActions conversation={conversation} myId={me.id} />}

        <HeldBack className="gap-4">
          {/* The server cannot search, pin or list what a secret talk says. */}
          {!isSecret(conversation) && (
            <View className="flex-row gap-2">
              <Shortcut
                testID="info-search"
                icon={<Search size={20} color={colors.ink} />}
                label={t("info.search")}
                onPress={() => openPanel("search")}
              />
              <Shortcut
                testID="info-pins"
                icon={<Pin size={20} color={colors.ink} />}
                label={t("info.pins")}
                onPress={() => openPanel("pins")}
              />
              <Shortcut
                testID="info-media"
                icon={<Images size={20} color={colors.ink} />}
                label={t("info.media")}
                onPress={() => openPanel("media")}
              />
            </View>
          )}

          {accepted && viewer && (
            <Section>
              <SwitchRow
                testID="info-pinned"
                label={t("info.pinned")}
                hint={t("info.pinnedHint")}
                value={viewer.pinned}
                onChange={(pinned) => void actions.setPinned(conversation, pinned)}
              />
              <SwitchRow
                testID="info-muted"
                label={t("info.muted")}
                hint={t("info.mutedHint")}
                value={isMuted(viewer)}
                onChange={(muted) =>
                  muted
                    ? setDialog({ type: "mute", conversation })
                    : void actions.unmute(conversation)
                }
              />
              <SwitchRow
                testID="info-archived"
                label={t("info.archived")}
                hint={t("info.archivedHint")}
                value={viewer.archived}
                onChange={(archived) => void actions.setArchived(conversation, archived)}
              />
            </Section>
          )}

          <DisappearingSection conversation={conversation} />

          {accepted && !isAnonymous(conversation) && (
            <BotInstructionsSection conversation={conversation} />
          )}

          <AnonymousGroupSettings conversation={conversation} />

          <GroupSettings conversation={conversation} />

          {group && <GroupDoor conversation={conversation} />}

          {group && <Members conversation={conversation} me={me} />}

          <Section>
            <Row
              testID="info-hide"
              leading={<EyeOff size={20} color={colors.ink} />}
              title={t("menu.hide")}
              onPress={() => setDialog({ type: "hide", conversation })}
            />
            {conversation.ownerCanClose && viewer?.role === chat.MemberRole.OWNER && (
              <Row
                testID="info-close"
                leading={<Trash2 size={20} color={colors["word-danger"]} />}
                title={t("group.close")}
                danger
                onPress={() => setDialog({ type: "close", conversation })}
              />
            )}
            {group && (
              <Row
                testID="info-leave"
                leading={<LogOut size={20} color={colors["word-danger"]} />}
                title={t("common:people.leave")}
                danger
                onPress={() => setDialog({ type: "leave", conversation })}
              />
            )}
          </Section>
        </HeldBack>
      </HeldScope>

      <ConversationDialogs
        dialog={dialog}
        myId={me.id}
        onClose={() => setDialog(null)}
        // Hidden or left: the conversation is gone, and so is the way back into it.
        onGone={() => openTab("chats")}
      />
    </Page>
  );
}

/** What the group can do together. */
function GroupActions({ conversation, myId }: { conversation: chat.Conversation; myId: string }) {
  const titleOf = useTitleOf();
  const { tiles, runs, sheet } = useGroupActions(conversation);
  const accepted = conversation.viewer?.requestState === chat.RequestState.ACCEPTED;
  const next = useNextStep(AFTER.hangoutMade, runs);
  useJustMade(
    conversation.id,
    (step) => say(SPACES_ANSWERS, "toast.hangoutCreated", {}, step),
    () => next({ group: { conversationId: conversation.id } }),
  );
  return (
    <>
      <ActionTiles offers={tiles} about={titleOf(conversation, myId)} runs={runs} />
      {accepted && hasRooms(conversation) && (
        <GroupRooms conversation={conversation} starts={tiles.own} runs={runs} />
      )}
      {sheet}
    </>
  );
}

/** One of the three ways to find something in the conversation, as a tile. */
function Shortcut({
  icon,
  label,
  onPress,
  testID,
}: {
  icon: ReactNode;
  label: string;
  onPress(): void;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-16 flex-1 items-center justify-center gap-1 rounded-2xl bg-surface py-3 active:bg-surface-2"
    >
      {icon}
      <Text className="text-center text-xs font-bold text-ink">{label}</Text>
    </Pressable>
  );
}

/** The other person of a direct conversation, and the way to their profile. */
function PeerIdentity({ conversation, myId }: { conversation: chat.Conversation; myId: string }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const peer = peerOf(conversation, myId);
  const href = profileHref(useIdentity({ user: peer }));
  return (
    <View className="items-center gap-2">
      <UserFace user={peer} size="xl" outlined />
      <UserName user={peer} size="xl" testID="info-title" />
      <UserHandle user={peer} />
      {href && (
        <Button
          center
          testID="info-profile"
          size="sm"
          variant="secondary"
          icon={<UserRound size={16} color={colors.ink} />}
          onPress={() => router.push(href)}
        >
          {t("info.profile")}
        </Button>
      )}
    </View>
  );
}

/** A group's icon and name; the owner and admins change both. A secret one has no icon. */
function GroupIdentity({ conversation, me }: { conversation: chat.Conversation; me: Shown }) {
  const titleOf = useTitleOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const canName = manages(conversation.viewer?.role);
  const canEdit = isNamedGroup(conversation) && canName;
  const { name: calledNow } = useCalled()(conversation, me.id);
  const [saving, setSaving] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [picking, setPicking] = useState(false);
  const actions = useConversationActions();

  const update = (change: { name?: string; iconAssetId?: string }) =>
    putAnswer(queryClient, conversation.id, () =>
      conversationClient().updateGroup({ conversationId: conversation.id, ...change }),
    );

  const upload = usePictureUpload({
    purpose: media.AssetPurpose.AVATAR,
    namespace: "chat",
    frame: AVATAR_FRAME,
  });
  /** The new icon, up and being saved. */
  const [chosen, setChosen] = useState<string>();
  // The icon is the account's that chose it: after a switch nothing is uploaded or changed.
  const changeIcon = async (image: LocalMedia | null, account?: Account) => {
    setSaving(true);
    try {
      let assetId = "";
      if (image && account) {
        const sent = await upload.send(image, account);
        if (!sent) return;
        assetId = sent.asset.id;
        setChosen(sent.uri);
      }
      await asAccount(() => update({ iconAssetId: assetId }), account);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
    } finally {
      setChosen(undefined);
      setSaving(false);
    }
  };
  const shown = upload.sending ?? chosen;
  const icon = useAddMedia({
    rules: { kinds: ["image"], max: 1, aspect: 1 },
    onAdd: ([image], account) => void changeIcon(image, account),
  });

  // The name by `@tokuly/core/chat/rules`; a refusal of it lands under the field.
  const rename = useAppForm({
    defaultValues: { name: calledNow },
    onSubmit: async ({ value, formApi }) => {
      try {
        const name = v.parse(groupNameRule, value.name);
        const done = await asAccount(async () => {
          if (isSecret(conversation)) await secretTalks.rename(conversation.id, me.id, name);
          else await update({ name });
          return true;
        });
        if (done && savedWhole(formApi, value)) setRenaming(false);
      } catch (error) {
        showRefusal(formApi, error, RENAME_FIELD_OF_REASON, "chat");
      }
    },
  });
  const { submitting, blocked } = useSubmitting(rename);
  const renamed = useStore(rename.store, (state) => state.values.name.trim() !== calledNow);
  const guard = useUnsavedGuard(renaming && renamed);
  const cancelRename = () => {
    const end = () => setRenaming(false);
    if (renamed) guard.ask(end);
    else end();
  };
  // Back ends the renaming, not the page around it.
  useFocusEffect(
    useCallback(() => {
      if (!renaming) return;
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        cancelRename();
        return true;
      });
      return () => subscription.remove();
    }, [renaming, renamed]),
  );

  return (
    <View className="items-center gap-2">
      {canEdit ? (
        <Pressable
          testID="group-icon"
          accessibilityRole="button"
          accessibilityLabel={t("group.chooseIcon")}
          disabled={saving}
          onPress={icon.open}
          className={saving && !shown ? "opacity-60" : ""}
        >
          <ConversationAvatar conversation={conversation} myId={me.id} size="xl" />
          {shown && (
            <View className="absolute inset-0 overflow-hidden rounded-3xl">
              <Image
                source={{ uri: shown }}
                contentFit="cover"
                style={{ width: "100%", height: "100%" }}
              />
              {upload.veil}
            </View>
          )}
          <View className="absolute right-0 bottom-0 size-8 items-center justify-center rounded-full bg-ink">
            <Camera size={16} color={colors.surface} />
          </View>
        </Pressable>
      ) : (
        <ConversationAvatar conversation={conversation} myId={me.id} size="xl" />
      )}
      {renaming ? (
        <View className="w-full">
          <FieldRow>
            <View className="min-w-0 flex-1">
              <rename.AppField name="name" validators={{ onChange: groupNameRule }}>
                {(field) => (
                  <field.TextField
                    namespace="chat"
                    testID="group-rename"
                    label={t("group.name")}
                    maxLength={GROUP_NAME_MAX}
                    sends
                    // The field appears because the person asked to rename.
                    autoFocus
                  />
                )}
              </rename.AppField>
            </View>
            <View className="flex-row gap-1 pb-1">
              <IconButton
                testID="group-rename-cancel"
                label={t("common:actions.cancel")}
                icon={<X size={20} color={colors.ink} />}
                onPress={cancelRename}
              />
              <IconButton
                testID="group-rename-save"
                label={t("actions.save")}
                disabled={submitting || blocked}
                icon={<Check size={20} color={colors.ink} />}
                onPress={() => void submitForm(rename)}
              />
            </View>
          </FieldRow>
        </View>
      ) : (
        <View className="max-w-full flex-row items-center gap-1.5">
          <Text
            testID="info-title"
            numberOfLines={1}
            className="shrink text-2xl font-black text-ink"
          >
            {titleOf(conversation, me.id)}
          </Text>
          {canName && (
            <IconButton
              testID="group-rename-open"
              label={t("group.rename")}
              icon={<Pencil size={18} color={colors["ink-soft"]} />}
              onPress={() => {
                rename.reset({ name: calledNow });
                setRenaming(true);
              }}
            />
          )}
        </View>
      )}
      <Text className="text-sm font-bold text-ink-soft">
        {t("group.memberCount", { count: conversation.memberCount })}
      </Text>
      {isAnonymous(conversation) && <ShownAs conversation={conversation} me={me} />}
      {canEdit && (
        <View className="flex-row flex-wrap justify-center gap-1">
          {conversation.icon?.url && (
            <Button
              testID="group-icon-remove"
              size="sm"
              variant="ghost"
              disabled={saving}
              onPress={() => void changeIcon(null)}
            >
              {t("group.removeIcon")}
            </Button>
          )}
          {hasRooms(conversation) && (
            <Button testID="group-emoji" size="sm" variant="ghost" onPress={() => setPicking(true)}>
              {t("group.emoji")}
            </Button>
          )}
          {hasRooms(conversation) && conversation.emoji !== "" && (
            <Button
              testID="group-emoji-remove"
              size="sm"
              variant="ghost"
              onPress={() => void actions.updateGroup(conversation, { emoji: "" })}
            >
              {t("group.removeEmoji")}
            </Button>
          )}
        </View>
      )}
      <EmojiPicker
        visible={picking}
        once
        custom={false}
        title={t("group.emoji")}
        onPick={(emoji) => void actions.updateGroup(conversation, { emoji })}
        onClose={() => setPicking(false)}
      />
      {icon.node}
    </View>
  );
}

/**
 * How people come into a group without a friend in it: the invite links for whoever may make them;
 * who waits to be let in and who was removed, for its managers.
 */
function GroupDoor({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation(["chat", "invites"]);
  const { colors } = useTheme();
  const inviting = useGroupInvites(conversation);
  const managing = manages(conversation.viewer?.role);
  const requests = useQuery({
    ...groupInviteQueries.requests(inviteClient, conversation.id),
    enabled: managing,
  });
  if (!canInvite(conversation)) return null;
  const open = (screen: "requests" | "removed") =>
    router.push({ pathname: `/chat/[id]/${screen}`, params: { id: conversation.id } });
  return (
    <Section>
      <Row
        testID="info-invites"
        leading={<Link2 size={20} color={colors.ink} />}
        title={t("invites:link.title")}
        onPress={() => inviting.open("links")}
      />
      {managing && (
        <>
          <Row
            testID="info-requests"
            leading={<UserRoundCheck size={20} color={colors.ink} />}
            title={t("invite.requests")}
            badge={requests.data?.length}
            onPress={() => open("requests")}
          />
          <Row
            testID="info-removed"
            leading={<UserRoundX size={20} color={colors.ink} />}
            title={t("invite.removed")}
            onPress={() => open("removed")}
          />
        </>
      )}
      {inviting.sheet}
    </Section>
  );
}

/** The members of a group with their roles, and what the viewer's own role lets them do. */
function Members({ conversation, me }: { conversation: chat.Conversation; me: Shown }) {
  const nameOf = useNameOf();
  const { t } = useTranslation(["chat", "spaces"]);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const capabilities = useCapabilities();
  const visible = seesMembers(conversation);
  const who = useWho(conversation.id);
  const members = useMembers(conversation.id, visible);
  const inviting = useGroupInvites(conversation);
  const [silencing, setSilencing] = useState<chat.Person>();
  // Unread is quiet: who is inside is said beside the names, and in its own place on this page.
  const voiceRoom = useVoiceRoom(conversation.id, hasRooms(conversation)).data;
  const inside = new Set(voiceRoom?.inside.map(({ user }) => user?.id));
  const rows = members.data?.pages.flatMap((page) => page.members) ?? [];
  const memberIds = rows.flatMap((member) => personId(member.user) ?? []);
  const myRole = conversation.viewer?.role;
  const room = memberLimitOf(conversation, capabilities) - conversation.memberCount;
  const mayAdd = room > 0 && canAdd(conversation);
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: chatKeys.members(conversation.id) });

  /** One change as the account that asked; said once it is done, and only to that account. */
  const run = async (work: () => Promise<unknown>, said: () => void) => {
    try {
      const answer = await asAccount(async () => {
        await work();
        return true;
      });
      if (!answer) return;
      await refresh();
      said();
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
      return REFUSED;
    }
  };
  const setRole = (userId: string, role: chat.MemberRole, said: () => void) =>
    run(
      () => conversationClient().setMemberRole({ conversationId: conversation.id, userId, role }),
      said,
    );
  const remove = (userId: string, name: string) =>
    run(
      async () => {
        await putAnswer(queryClient, conversation.id, () =>
          conversationClient().removeMember({ conversationId: conversation.id, userId }),
        );
        afterMembersChanged(conversation, me.id);
      },
      () => say(CHAT_ANSWERS, "common:people.removed", { name }),
    );

  const silence = (userId: string, silenced: boolean, forMs: number | null = null) =>
    run(
      () =>
        conversationClient().silenceMember({
          conversationId: conversation.id,
          userId,
          silenced,
          silencedUntil: forMs === null ? undefined : fromDate(new Date(Date.now() + forMs)),
        }),
      () => say(CHAT_ANSWERS, silenced ? "toast.silenced" : "toast.unsilenced"),
    );

  const menuOf = (member: chat.Member): SheetAction[] => {
    const user = who(member.user);
    if (!user || user.id === me.id) return [];
    const name = nameOf({ user });
    const entries: SheetAction[] = [];
    // A silence holds for no manager.
    if (isAnonymous(conversation) && manages(myRole) && !manages(member.role))
      entries.push(
        isSilenced(member)
          ? {
              key: "unsilence",
              label: t("anonymous.unsilence"),
              icon: <MessageCircle size={20} color={colors.ink} />,
              onPress: () => void silence(user.id, false),
            }
          : {
              key: "silence",
              label: t("anonymous.silence"),
              icon: <MessageCircleOff size={20} color={colors.ink} />,
              onPress: () => setSilencing(member.user),
            },
      );
    if (myRole === chat.MemberRole.OWNER)
      entries.push(
        member.role === chat.MemberRole.ADMIN
          ? {
              key: "remove-admin",
              label: t("common:people.removeAdmin"),
              icon: <ShieldOff size={20} color={colors.ink} />,
              onPress: () =>
                void setRole(user.id, chat.MemberRole.MEMBER, () =>
                  say(CHAT_ANSWERS, "toast.roleChanged"),
                ),
            }
          : {
              key: "make-admin",
              label: t("common:people.makeAdmin"),
              icon: <Shield size={20} color={colors.ink} />,
              onPress: () =>
                void setRole(user.id, chat.MemberRole.ADMIN, () =>
                  say(CHAT_ANSWERS, "toast.roleChanged"),
                ),
            },
        {
          key: "hand-over",
          label: t("common:people.giveOwner"),
          icon: <Crown size={20} color={colors.ink} />,
          onPress: () =>
            void confirm({
              title: t("common:people.giveOwnerTitle", { name }),
              description: t("members.handOverLead"),
              confirmLabel: t("common:people.giveOwner"),
              send: () =>
                setRole(user.id, chat.MemberRole.OWNER, () =>
                  say(CHAT_ANSWERS, "toast.handedOver"),
                ),
            }),
        },
      );
    if (
      myRole === chat.MemberRole.OWNER ||
      (myRole === chat.MemberRole.ADMIN && member.role === chat.MemberRole.MEMBER)
    )
      entries.push({
        key: "remove-member",
        label: t("common:people.remove"),
        icon: <UserMinus size={20} color={colors["word-danger"]} />,
        destructive: true,
        onPress: () =>
          void confirm({
            title: t("common:people.removeTitle", { name }),
            description: t("members.removeLead"),
            confirmLabel: t("common:people.remove"),
            danger: true,
            send: () => remove(user.id, name),
          }),
      });
    return entries;
  };

  return (
    <View className="gap-2">
      <Heading
        level={4}
        action={
          mayAdd && (
            <Button
              testID="members-add"
              size="sm"
              variant="ghost"
              icon={<UserPlus size={16} color={colors.ink} />}
              onPress={() => inviting.open("invite")}
            >
              {t("members.add")}
            </Button>
          )
        }
      >
        {t("members.title", { count: conversation.memberCount })}
      </Heading>
      {!visible ? (
        <Text testID="members-hidden" className="px-1 text-sm text-ink-soft">
          {t("anonymous.membersHidden")}
        </Text>
      ) : notRead(members) ? (
        <NotRead compact query={members} namespace="chat" />
      ) : (
        <Section testID="member-list">
          {rows.map((member) => {
            const user = who(member.user);
            if (!user) return null;
            return (
              <UserRow
                key={user.id}
                testID={`member-${mentionNameOf(user)}`}
                user={user}
                you={user.id === me.id}
                personRole={
                  member.role === chat.MemberRole.OWNER
                    ? "owner"
                    : member.role === chat.MemberRole.ADMIN
                      ? "admin"
                      : undefined
                }
                badges={
                  isSilenced(member) &&
                  !manages(member.role) && <Chip>{t("anonymous.silenced")}</Chip>
                }
                detail={inside.has(user.id) ? t("spaces:hangout.insideNow") : undefined}
                menu={menuOf(member)}
              />
            );
          })}
        </Section>
      )}
      {visible && <LoadMore query={members} button />}
      {/* It would send what is said to an AI. */}
      {mayAdd && !isSecret(conversation) && (
        <InviteBotRow
          conversationId={conversation.id}
          memberIds={memberIds}
          onAdded={() => void refresh()}
        />
      )}
      {hasRooms(conversation) && <Asked conversation={conversation} myId={me.id} />}
      <SilenceSheet
        member={who(silencing)}
        onPick={(user, forMs) => void silence(user.id, true, forMs)}
        onClose={() => setSilencing(undefined)}
      />
      {inviting.sheet}
    </View>
  );
}

/** Who was asked into the group and has not answered, latest first. */
function Asked({ conversation, myId }: { conversation: chat.Conversation; myId: string }) {
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  const calls = useGroupCalls();
  // Unread is quiet: a group that asks nobody first has none.
  const asked = useQuery(groupInviteQueries.invited(inviteClient, conversation.id));
  const takeBack = useMutation({
    mutationFn: (userId: string) => asAccount(() => calls.takeBack(conversation.id, userId)),
    onError: (error) => toast.error(errorMessage(error, { namespace: "chat" })),
  });
  if (!asked.data?.length) return null;
  return (
    <Section title={t("hangout.pending")} testID="asked-list">
      {asked.data.map(({ user, invitedBy }) => {
        if (!user) return null;
        const mine = manages(conversation.viewer?.role) || invitedBy?.id === myId;
        return (
          <UserRow
            key={user.id}
            testID={`asked-${user.handle}`}
            user={user}
            detail={t("hangout.waiting")}
            menuBusy={takeBack.isPending}
            menu={
              mine
                ? [
                    {
                      key: "withdraw",
                      label: t("hangout.withdraw"),
                      icon: <UserMinus size={20} color={colors["word-danger"]} />,
                      destructive: true,
                      onPress: () => takeBack.mutate(user.id),
                    },
                  ]
                : []
            }
          />
        );
      })}
    </Section>
  );
}
