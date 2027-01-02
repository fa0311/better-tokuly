import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { chat, fromDate } from "@tokuly/api";
import { AFTER, REFUSED } from "@tokuly/core/actions";
import {
  canAdd,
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
  peerOf,
  personId,
  seesMembers,
} from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { GROUP_NAME_MAX, groupNameRule, RENAME_FIELD_OF_REASON } from "@tokuly/core/chat/rules";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import {
  Check,
  Crown,
  EyeOff,
  Images,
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
  X,
} from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { toast } from "sonner";
import * as v from "valibot";
import { UserHandle, UserLink, UserRow, useNameOf } from "#/components/identity";
import { useLeaveGuard } from "#/components/leave-guard";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { refuseFields, savedWhole, useAppForm } from "#/components/ui/form";
import { LoadMore } from "#/components/ui/load-more";
import type { MenuAction } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { PlainButton, type PlainButtonProps } from "#/components/ui/plain-button";
import { Row } from "#/components/ui/row";
import { SwitchRow } from "#/components/ui/switch";
import { ActionTiles } from "#/features/engagement";
import { useJustMade, useNextStep } from "#/features/engagement/next-step";
import { useGroupCalls, useVoiceRoom } from "#/features/spaces/hangout/data";
import { isInputMethodKey } from "#/lib/input-method";
import { say } from "#/lib/say";
import { askUnsent } from "#/lib/unsent";
import { useTranslation } from "#/lib/use-translation";
import { useConversationActions } from "./actions";
import { AnonymousGroupSettings, ShownAs, SilenceDialog } from "./anonymous-group";
import { chatKeys, conversationClient } from "./api";
import { InviteBotRow } from "./bot";
import { BotInstructionsRow } from "./bot-instructions";
import { ConversationAvatar, GroupFace } from "./conversation-avatar";
import { useConversationContext } from "./conversation-context";
import type { ConversationDialog } from "./conversation-dialogs";
import { putAnswer } from "./conversations";
import { DisappearingField } from "./disappearing";
import { EmojiDialog } from "./emoji-picker";
import { errorMessage } from "./errors";
import { InviteGroup, useGroupActions } from "./group-actions";
import { GroupIconPicker } from "./group-icon";
import { GroupRooms } from "./group-room";
import { GroupSettings } from "./group-settings";
import { inviteClient } from "./invite-client";
import { GroupDoor } from "./invites";
import { useMembers } from "./members";
import { useTitleOf } from "./people";
import { useCalled } from "./secret/held";
import { afterMembersChanged, secretTalks } from "./secret/talk";

export type PanelKind = "info" | "search" | "pinned" | "media";

/**
 * Everything about the conversation itself: who it is with, the viewer's
 * preferences for it, and — for groups — its name, icon and members with
 * their roles.
 */
export function InfoPanel({
  onShow,
  onDialog,
}: {
  onShow(panel: PanelKind): void;
  onDialog(dialog: ConversationDialog): void;
}) {
  const titleOf = useTitleOf();
  const { t } = useTranslation("chat");
  const { conversation, me } = useConversationContext();
  const actions = useConversationActions();
  const viewer = conversation.viewer;
  const group = isGroup(conversation);
  const peer = peerOf(conversation, me.id);
  const accepted = viewer?.requestState === chat.RequestState.ACCEPTED;

  return (
    <div className="fills-down flex flex-col gap-5">
      {group ? (
        <GroupIdentity />
      ) : (
        <div className="flex flex-col items-center gap-2 text-center">
          <ConversationAvatar conversation={conversation} myId={me.id} size="xl" />
          <p className="max-w-full truncate text-xl font-black">{titleOf(conversation, me.id)}</p>
          {peer && !peer.deleted && (
            <>
              <UserHandle user={peer} className="block -mt-1 font-bold text-ink-soft" />
              <UserLink
                user={peer}
                className="pressable sticker-sm inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-bold"
              >
                <UserRound className="size-4" />
                {t("info.profile")}
              </UserLink>
            </>
          )}
        </div>
      )}

      {group && <GroupActions />}

      {/* The server cannot search, pin or list what a secret talk says. */}
      {!isSecret(conversation) && (
        <div className="grid grid-cols-3 gap-2">
          <Shortcut icon={<Search />} label={t("info.search")} onClick={() => onShow("search")} />
          <Shortcut icon={<Pin />} label={t("info.pins")} onClick={() => onShow("pinned")} />
          <Shortcut icon={<Images />} label={t("info.media")} onClick={() => onShow("media")} />
        </div>
      )}

      {accepted && viewer && (
        <section className="-mx-3">
          <SwitchRow
            label={t("info.pinned")}
            hint={t("info.pinnedHint")}
            checked={viewer.pinned}
            onChange={(pinned) => void actions.setPinned(conversation, pinned)}
          />
          <SwitchRow
            label={t("info.muted")}
            hint={t("info.mutedHint")}
            checked={isMuted(viewer)}
            onChange={(muted) =>
              muted ? onDialog({ type: "mute", conversation }) : void actions.unmute(conversation)
            }
          />
          <SwitchRow
            label={t("info.archived")}
            hint={t("info.archivedHint")}
            checked={viewer.archived}
            onChange={(archived) => void actions.setArchived(conversation, archived)}
          />
        </section>
      )}

      <DisappearingField conversation={conversation} />
      {accepted && !isAnonymous(conversation) && <BotInstructionsRow conversation={conversation} />}

      <AnonymousGroupSettings conversation={conversation} />
      <GroupSettings conversation={conversation} />
      {group && <GroupDoor />}
      {group && <Members />}

      <section className="-mx-3">
        <Row
          leading={<EyeOff className="size-5 shrink-0" />}
          title={t("menu.hide")}
          onClick={() => onDialog({ type: "hide", conversation })}
        />
        {conversation.ownerCanClose && viewer?.role === chat.MemberRole.OWNER && (
          <Row
            danger
            leading={<Trash2 className="size-5 shrink-0" />}
            title={t("group.close")}
            onClick={() => onDialog({ type: "close", conversation })}
          />
        )}
        {group && (
          <Row
            danger
            leading={<LogOut className="size-5 shrink-0" />}
            title={t("common:people.leave")}
            onClick={() => onDialog({ type: "leave", conversation })}
          />
        )}
      </section>
    </div>
  );
}

/** What the group can do together. */
function GroupActions() {
  const titleOf = useTitleOf();
  const { conversation, me, accepted } = useConversationContext();
  const { tiles, runs, dialogs } = useGroupActions();
  const next = useNextStep(AFTER.hangoutMade, runs);
  useJustMade(
    conversation.id,
    (step) => say(SPACES_ANSWERS, "toast.hangoutCreated", {}, step),
    () => next({ group: { conversationId: conversation.id } }),
  );
  return (
    <>
      <ActionTiles offers={tiles} about={titleOf(conversation, me.id)} runs={runs} />
      {accepted && hasRooms(conversation) && <GroupRooms starts={tiles.own} runs={runs} />}
      {dialogs}
    </>
  );
}

function Shortcut({ icon, label, onClick }: { icon: ReactNode; label: string; onClick(): void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="pressable flex flex-col items-center gap-1 rounded-2xl bg-surface-2 py-3 text-xs font-bold [&>svg]:size-5"
    >
      {icon}
      {label}
    </button>
  );
}

/** A group's icon and name; owner and admins can change both. A secret one has no icon. */
function GroupIdentity() {
  const titleOf = useTitleOf();
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation, me } = useConversationContext();
  const canName = manages(conversation.viewer?.role);
  const canEdit = isNamedGroup(conversation) && canName;
  const { name: calledNow } = useCalled()(conversation, me.id);
  const [renaming, setRenaming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [picking, setPicking] = useState(false);
  const actions = useConversationActions();

  const update = (change: { name?: string; iconAssetId?: string }) =>
    putAnswer(queryClient, conversation.id, () =>
      conversationClient().updateGroup({ conversationId: conversation.id, ...change }),
    );
  const changeIcon = async (iconAssetId: string) => {
    setSaving(true);
    try {
      await update({ iconAssetId });
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };
  // The name by `@tokuly/core/chat/rules`; a refusal of it lands under it.
  const rename = useAppForm({
    defaultValues: { name: calledNow },
    onSubmit: async ({ value, formApi }) => {
      try {
        const name = v.parse(groupNameRule, value.name);
        if (isSecret(conversation)) await secretTalks.rename(conversation.id, me.id, name);
        else await update({ name });
        if (savedWhole(formApi, value)) endRename();
      } catch (refusal) {
        const error = refuseFields(formApi, refusal, RENAME_FIELD_OF_REASON, "chat");
        if (error) toast.error(error);
      }
    },
  });
  const renamed = useStore(rename.store, (state) => state.values.name.trim() !== calledNow);
  const guard = useLeaveGuard(renaming && renamed);
  const pencil = useRef<HTMLButtonElement>(null);
  const endRename = () => {
    flushSync(() => setRenaming(false));
    pencil.current?.focus({ preventScroll: true });
  };
  const cancel = () => (renamed ? askUnsent(endRename) : endRename());

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      {guard.question}
      {canEdit ? (
        <GroupIconPicker
          imageUrl={conversation.icon?.url}
          standIn={<GroupFace conversation={conversation} />}
          sending={saving}
          onUploaded={changeIcon}
        />
      ) : (
        <ConversationAvatar conversation={conversation} myId={me.id} size="xl" />
      )}
      {renaming ? (
        <rename.AppForm>
          <div
            className="contents"
            onKeyDown={(event) => {
              if (event.key !== "Escape" || isInputMethodKey(event)) return;
              // It ends the renaming, not the panel around it.
              event.stopPropagation();
              cancel();
            }}
          >
            <rename.Form className="flex w-full items-start gap-2 text-left">
              <rename.AppField name="name" validators={{ onChange: groupNameRule }}>
                {(field) => (
                  <field.TextField
                    namespace="chat"
                    className="min-w-0 flex-1"
                    aria-label={t("group.name")}
                    maxLength={GROUP_NAME_MAX}
                    // The field appears because the person asked to rename.
                    autoFocus
                  />
                )}
              </rename.AppField>
              <Button
                size="icon-sm"
                variant="ghost"
                className="mt-1.5 shrink-0"
                aria-label={t("common:actions.cancel")}
                onClick={cancel}
              >
                <X className="size-4" />
              </Button>
              <rename.SubmitButton
                size="icon-sm"
                className="mt-1.5 shrink-0"
                aria-label={t("actions.save")}
                icon={<Check className="size-4" />}
              />
            </rename.Form>
          </div>
        </rename.AppForm>
      ) : (
        <p className="flex max-w-full items-center gap-1.5 text-xl font-black">
          <span className="truncate">{titleOf(conversation, me.id)}</span>
          {canName && (
            <button
              ref={pencil}
              type="button"
              aria-label={t("group.rename")}
              onClick={() => {
                rename.reset({ name: calledNow });
                setRenaming(true);
              }}
              className="grid size-8 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
            >
              <Pencil className="size-4" />
            </button>
          )}
        </p>
      )}
      <p className="-mt-1 text-sm font-bold text-ink-soft">
        {t("group.memberCount", { count: conversation.memberCount })}
      </p>
      {isAnonymous(conversation) && <ShownAs conversation={conversation} me={me} />}
      {canEdit && (
        <div className="-my-2 flex flex-wrap justify-center gap-x-4">
          {conversation.icon?.url && (
            <IdentityButton sending={saving} onClick={() => void changeIcon("")}>
              {t("group.removeIcon")}
            </IdentityButton>
          )}
          {hasRooms(conversation) && (
            <IdentityButton onClick={() => setPicking(true)}>{t("group.emoji")}</IdentityButton>
          )}
          {hasRooms(conversation) && conversation.emoji && (
            <IdentityButton onClick={() => void actions.updateGroup(conversation, { emoji: "" })}>
              {t("group.removeEmoji")}
            </IdentityButton>
          )}
        </div>
      )}
      <EmojiDialog
        open={picking}
        onOpenChange={setPicking}
        title={t("group.emoji")}
        onPick={(emoji) => void actions.updateGroup(conversation, { emoji })}
      />
    </div>
  );
}

function IdentityButton(props: PlainButtonProps) {
  return <PlainButton {...props} className="min-h-11 text-xs font-bold text-ink-soft underline" />;
}

type MemberAction = { type: "remove" | "handOver"; member: chat.Member } | null;

/** The members of a group with their roles, and what the viewer's own role lets them do. */
function Members() {
  const nameOf = useNameOf();
  const { t } = useTranslation(["chat", "spaces"]);
  const queryClient = useQueryClient();
  const { conversation, me, who, capabilities } = useConversationContext();
  const visible = seesMembers(conversation);
  const members = useMembers(conversation.id, visible);
  const [adding, setAdding] = useState(false);
  const [pending, setPending] = useState<MemberAction>(null);
  const [silencing, setSilencing] = useState<chat.Person>();
  // Unread is quiet: who is inside is said beside the names, and in its own place on this page.
  const room = useVoiceRoom(conversation.id, hasRooms(conversation)).data;
  const inside = new Set(room?.inside.map(({ user }) => user?.id));
  const rows = members.data?.pages.flatMap((page) => page.members) ?? [];
  const myRole = conversation.viewer?.role;
  const mayAdd =
    canAdd(conversation) && conversation.memberCount < memberLimitOf(conversation, capabilities);
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: chatKeys.members(conversation.id) });

  const run = async (work: () => Promise<void>, said: () => void) => {
    try {
      await work();
      await refresh();
      said();
    } catch (error) {
      toast.error(errorMessage(error));
      return REFUSED;
    }
  };
  const setRole = (member: chat.Member, role: chat.MemberRole, said: () => void) =>
    run(async () => {
      await conversationClient().setMemberRole({
        conversationId: conversation.id,
        userId: personId(member.user),
        role,
      });
    }, said);
  const remove = (member: chat.Member) =>
    run(
      async () => {
        await putAnswer(queryClient, conversation.id, () =>
          conversationClient().removeMember({
            conversationId: conversation.id,
            userId: personId(member.user),
          }),
        );
        afterMembersChanged(conversation, me.id);
      },
      () =>
        say(CHAT_ANSWERS, "common:people.removed", { name: nameOf({ user: who(member.user) }) }),
    );

  const silence = (userId: string, silenced: boolean, forMs: number | null = null) =>
    run(
      async () => {
        await conversationClient().silenceMember({
          conversationId: conversation.id,
          userId,
          silenced,
          silencedUntil: forMs === null ? undefined : fromDate(new Date(Date.now() + forMs)),
        });
      },
      () => say(CHAT_ANSWERS, silenced ? "toast.silenced" : "toast.unsilenced"),
    );

  const menuFor = (member: chat.Member): MenuAction[] => {
    if (!member.user || personId(member.user) === me.id) return [];
    const user = member.user;
    const entries: MenuAction[] = [];
    // A silence holds for no manager.
    if (isAnonymous(conversation) && manages(myRole) && !manages(member.role))
      entries.push(
        isSilenced(member)
          ? {
              label: t("anonymous.unsilence"),
              icon: <MessageCircle />,
              onSelect: () => void silence(personId(user) ?? "", false),
            }
          : {
              label: t("anonymous.silence"),
              icon: <MessageCircleOff />,
              onSelect: () => setSilencing(user),
            },
      );
    if (myRole === chat.MemberRole.OWNER) {
      entries.push(
        member.role === chat.MemberRole.ADMIN
          ? {
              label: t("common:people.removeAdmin"),
              icon: <ShieldOff />,
              onSelect: () =>
                void setRole(member, chat.MemberRole.MEMBER, () =>
                  say(CHAT_ANSWERS, "toast.roleChanged"),
                ),
            }
          : {
              label: t("common:people.makeAdmin"),
              icon: <Shield />,
              onSelect: () =>
                void setRole(member, chat.MemberRole.ADMIN, () =>
                  say(CHAT_ANSWERS, "toast.roleChanged"),
                ),
            },
        {
          label: t("common:people.giveOwner"),
          icon: <Crown />,
          onSelect: () => setPending({ type: "handOver", member }),
        },
      );
    }
    if (
      myRole === chat.MemberRole.OWNER ||
      (myRole === chat.MemberRole.ADMIN && member.role === chat.MemberRole.MEMBER)
    ) {
      entries.push({
        label: t("common:people.remove"),
        icon: <UserMinus />,
        danger: true,
        onSelect: () => setPending({ type: "remove", member }),
      });
    }
    return entries;
  };

  return (
    <section>
      <Heading
        level={4}
        className="pt-3 pb-1"
        action={
          mayAdd && (
            <Button
              size="sm"
              variant="ghost"
              icon={<UserPlus className="size-4" />}
              onClick={() => setAdding(true)}
            >
              {t("members.add")}
            </Button>
          )
        }
      >
        {t("members.title", { count: conversation.memberCount })}
      </Heading>
      {!visible ? (
        <p className="py-2 text-sm text-ink-soft" data-testid="members-hidden">
          {t("anonymous.membersHidden")}
        </p>
      ) : notRead(members) ? (
        <NotRead
          compact
          query={members}
          namespace="chat"
          loading={
            <div className="flex flex-col gap-2">
              {[0, 1, 2].map((index) => (
                <Skeleton key={index} className="h-12" />
              ))}
            </div>
          }
        />
      ) : (
        <ul className="-mx-2 flex flex-col" data-testid="member-list">
          {rows.map((member) => {
            const user = who(member.user);
            if (!user) return null;
            return (
              <li key={user.id} data-testid="member-row">
                <UserRow
                  user={user}
                  size="sm"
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
                    !manages(member.role) && (
                      <Chip className="shrink-0">{t("anonymous.silenced")}</Chip>
                    )
                  }
                  detail={inside.has(user.id) ? t("spaces:hangout.insideNow") : undefined}
                  menu={menuFor(member)}
                  className="rounded-2xl px-2 py-1.5 hover:bg-surface-2"
                />
              </li>
            );
          })}
        </ul>
      )}
      {visible && <LoadMore query={members} />}
      {/* It would send what is said to an AI. */}
      {mayAdd && !isSecret(conversation) && (
        <div className="-mx-3">
          <InviteBotRow
            conversationId={conversation.id}
            memberIds={rows.flatMap((member) => personId(member.user) ?? [])}
            onAdded={refresh}
          />
        </div>
      )}
      {hasRooms(conversation) && <Asked />}

      <SilenceDialog
        member={who(silencing)}
        onPick={(user, forMs) => void silence(user.id, true, forMs)}
        onClose={() => setSilencing(undefined)}
      />
      <InviteGroup open={adding} onOpenChange={setAdding} />
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title={
          pending?.type === "handOver"
            ? t("common:people.giveOwnerTitle", {
                name: nameOf({ user: who(pending.member.user) }),
              })
            : t("common:people.removeTitle", { name: nameOf({ user: who(pending?.member.user) }) })
        }
        description={
          pending?.type === "handOver" ? t("members.handOverLead") : t("members.removeLead")
        }
        confirmLabel={
          pending?.type === "handOver" ? t("common:people.giveOwner") : t("common:people.remove")
        }
        danger={pending?.type === "remove"}
        send={async () => {
          if (!pending) return;
          if (pending.type === "remove") return remove(pending.member);
          return setRole(pending.member, chat.MemberRole.OWNER, () =>
            say(CHAT_ANSWERS, "toast.handedOver"),
          );
        }}
      />
    </section>
  );
}

/** Who was asked into the group and has not answered, latest first. */
function Asked() {
  const { t } = useTranslation("spaces");
  const { conversation, me } = useConversationContext();
  const calls = useGroupCalls();
  // Unread is quiet: a group that asks nobody first has none.
  const asked = useQuery(groupInviteQueries.invited(inviteClient, conversation.id));
  const takeBack = useMutation({
    mutationFn: (userId: string) => calls.takeBack(conversation.id, userId),
    onError: (error) => toast.error(errorMessage(error)),
  });
  if (!asked.data?.length) return null;
  return (
    <>
      <Heading level={4} className="pt-3 pb-1">
        {t("hangout.pending")}
      </Heading>
      <ul className="-mx-2 flex flex-col" data-testid="asked-list">
        {asked.data.map(({ user, invitedBy }) => {
          if (!user) return null;
          const mine = manages(conversation.viewer?.role) || invitedBy?.id === me.id;
          return (
            <li key={user.id}>
              <UserRow
                user={user}
                size="sm"
                detail={t("hangout.waiting")}
                menu={
                  mine
                    ? [
                        {
                          label: t("hangout.withdraw"),
                          icon: <UserMinus />,
                          danger: true,
                          onSelect: () => takeBack.mutate(user.id),
                        },
                      ]
                    : []
                }
                className="rounded-2xl px-2 py-1.5 hover:bg-surface-2"
              />
            </li>
          );
        })}
      </ul>
    </>
  );
}
