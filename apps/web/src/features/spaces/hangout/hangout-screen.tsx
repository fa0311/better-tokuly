import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type chat, common, type spaces } from "@tokuly/api";
import { AFTER } from "@tokuly/core/actions";
import { groupInviteSubject, groupLinks } from "@tokuly/core/chat";
import type { Hangout, HangoutPerson } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { talkerOf } from "@tokuly/core/voice";
import {
  Bell,
  BellOff,
  Crown,
  DoorOpen,
  LogOut,
  MoreHorizontal,
  Pencil,
  Trash2,
  UserMinus,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserRow, useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { NotRead } from "#/components/ui/not-read";
import { Page, PageHeader, Skeleton } from "#/components/ui/page";
import { Scroller } from "#/components/ui/scroller";
import { inviteClient } from "#/features/chat/invite-client";
import { EmojiText } from "#/features/emoji";
import { useSubjectMenu } from "#/features/engagement";
import { useJustMade, useNextStep } from "#/features/engagement/next-step";
import { InviteSheet } from "#/features/invites";
import { useVoice, useVoices, voice } from "#/features/voice";
import { VoiceBar, VoiceEntrance } from "#/features/voice/bar";
import { VoiceTile } from "#/features/voice/tile";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useJoinAsked } from "#/lib/join-asked";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useHideTabBar } from "#/stores/shell";
import { ExitNotice } from "../exit-notice";
import { enterHangout } from "../session";
import { useHangout, useHangoutCalls } from "./data";
import { HangoutForm } from "./hangout-form";
import { useRespondToInvite } from "./hangouts-tab";

type Sheet = "invite" | "edit" | "quit" | "delete" | null;
type Confirm = { kind: "remove" | "transfer"; member: HangoutPerson } | null;

/** A friend group's always-on voice room: who is inside right now, and the door. */
export function HangoutScreen({ hangoutId }: { hangoutId: string }) {
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const { hangout, invitation, room, group, reads } = useHangout(hangoutId);
  const exit = useVoice((state) =>
    state.exit?.kind === "hangout" && state.exit.id === hangoutId ? state.exit : null,
  );

  if (exit) {
    return (
      <ExitNotice
        reason={exit.reason}
        action={
          hangout &&
          exit.reason !== "closed" && (
            <Button
              onClick={() => {
                voice.acknowledgeExit();
                void enterHangout(queryClient, hangout);
              }}
            >
              {t("exit.reconnect")}
            </Button>
          )
        }
      />
    );
  }
  if (room && invitation) return <Invited room={room} invitation={invitation} />;
  if (!hangout || !group)
    return (
      <Page title={t("tabs.hangouts")} back="/spaces">
        <NotRead query={reads} namespace="spaces" loading={<Skeleton className="h-64" />} />
      </Page>
    );
  return <Loaded hangout={hangout} group={group} />;
}

/** The person was asked in: who by, who is there already, and the answer. */
function Invited({
  room,
  invitation,
}: {
  room: spaces.GroupRoom;
  invitation: chat.GroupInvitation;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  const navigate = useNavigate();
  const respond = useRespondToInvite(room.groupId);
  const more = useSubjectMenu(
    { type: common.SubjectType.SPACE, id: room.groupId },
    { label: room.name, share: false, report: true },
  );
  const inside = new Set(room.inside.map(({ user }) => user?.id));
  return (
    <Page
      title={<Title of={room} />}
      back="/spaces"
      actions={<More of={room} menu={more.actions} />}
    >
      <Card className="flex flex-col items-center gap-3 text-center" data-testid="hangout-invite">
        <div className="text-5xl">{room.emoji || "🛋️"}</div>
        <p className="text-lg font-black">
          {t("hangout.invitedTitle", {
            name: nameOf({ user: invitation.invitedBy ?? invitation.owner }),
          })}
        </p>
        <p className="text-sm text-ink-soft">{t("hangout.invitedBody")}</p>
        <div className="flex gap-2">
          <Button
            variant="lime"
            loading={respond.isPending && respond.variables === true}
            disabled={respond.isPending}
            onClick={() => respond.mutate(true)}
          >
            {t("hangouts.accept")}
          </Button>
          <Button
            variant="ghost"
            disabled={respond.isPending}
            onClick={() =>
              respond.mutate(false, {
                onSuccess: () => void navigate({ to: "/spaces", search: { tab: "hangouts" } }),
              })
            }
          >
            {t("hangouts.decline")}
          </Button>
        </div>
      </Card>
      <section className="mt-6">
        <h2 className="text-lg font-black">
          {t("hangout.members")}
          <span className="ml-2 text-sm text-ink-faint">{invitation.memberCount}</span>
        </h2>
        <ul className="mt-2 flex flex-col" data-testid="hangout-members">
          {invitation.members.map((user) => (
            <li key={user.id}>
              <UserRow
                user={user}
                outlined
                personRole={user.id === invitation.owner?.id ? "owner" : undefined}
                detail={inside.has(user.id) ? t("hangout.insideNow") : undefined}
                className="rounded-2xl px-2 py-2"
              />
            </li>
          ))}
        </ul>
      </section>
      {more.dialogs}
    </Page>
  );
}

function Title({ of: { name, emoji } }: { of: Pick<Hangout, "name" | "emoji"> }) {
  return (
    <span className="flex items-center gap-2">
      <span>{emoji || "🛋️"}</span>
      <span className="truncate">
        <EmojiText text={name} />
      </span>
    </span>
  );
}

function More({ of: { name }, menu }: { of: Pick<Hangout, "name">; menu: MenuAction[] }) {
  const { t } = useTranslation("spaces");
  return (
    <Menu
      title={name}
      trigger={
        <Button variant="ghost" size="icon-sm" aria-label={t("room.more")}>
          <MoreHorizontal className="size-5" />
        </Button>
      }
      actions={menu}
    />
  );
}

function Loaded({ hangout, group }: { hangout: Hangout; group: chat.Conversation }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  useHideTabBar();
  const queryClient = useQueryClient();
  const calls = useHangoutCalls();
  const navigate = useNavigate();
  const myId = useMe()?.user?.id ?? "";
  const hangoutId = hangout.id;
  const { viewer, members, asked } = hangout;
  const active = useVoice((state) =>
    state.active?.kind === "hangout" && state.active.id === hangoutId ? state.active : null,
  );
  const voices = useVoices("hangout", hangoutId);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [entering, setEntering] = useState(false);
  const enter = async () => {
    setEntering(true);
    await enterHangout(queryClient, hangout);
    setEntering(false);
  };
  useJoinAsked(hangoutId, !hangout.closed && !active, () => void enter());

  const next = useNextStep(AFTER.hangoutMade, { invite: () => setSheet("invite") });
  useJustMade(
    hangoutId,
    (step) => say(SPACES_ANSWERS, "toast.hangoutCreated", {}, step),
    () => next({ hangout: { id: hangoutId } }),
  );

  const inside = members.filter((member) => member.inside);
  const fail = (error: unknown) => toast.error(errorMessage(error, { namespace: "spaces" }));
  const toList = () => void navigate({ to: "/spaces", search: { tab: "hangouts" } });

  const change = useMutation({
    mutationFn: (run: { call(): Promise<unknown>; said?(): void }) => run.call(),
    onSuccess: (_response, run) => {
      setSheet(null);
      setConfirm(null);
      run.said?.();
    },
    onError: fail,
  });
  /** Leaving the group for good, one way or the other. */
  const part = useMutation({
    mutationFn: async (kind: "quit" | "delete") => {
      if (active) await voice.leave();
      await (kind === "quit" ? calls.quit(hangoutId) : calls.close(hangoutId));
    },
    onSuccess: (_result, kind) => {
      say(SPACES_ANSWERS, kind === "quit" ? "toast.hangoutQuit" : "toast.hangoutDeleted");
      toList();
    },
    onError: fail,
  });

  const subject = { type: common.SubjectType.SPACE, id: hangoutId };
  const more = useSubjectMenu(subject, {
    label: hangout.name,
    share: false,
    report: !viewer.owner,
  });
  const menu: MenuAction[] = [
    ...(viewer.canInvite
      ? [{ label: t("hangout.invite"), icon: <UserPlus />, onSelect: () => setSheet("invite") }]
      : []),
    ...(viewer.manages
      ? [{ label: t("hangout.edit"), icon: <Pencil />, onSelect: () => setSheet("edit") }]
      : []),
    {
      label: t(viewer.muted ? "hangout.unmuteNotices" : "hangout.muteNotices"),
      icon: viewer.muted ? <Bell /> : <BellOff />,
      onSelect: () =>
        change.mutate({
          call: () => calls.mute(hangoutId, !viewer.muted),
          said: () => say(SPACES_ANSWERS, viewer.muted ? "toast.noticesOn" : "toast.noticesOff"),
        }),
    },
    ...more.actions,
    viewer.canClose
      ? {
          label: t("hangout.delete"),
          icon: <Trash2 />,
          danger: true,
          onSelect: () => setSheet("delete"),
        }
      : {
          label: t("common:people.leave"),
          icon: <LogOut />,
          danger: true,
          onSelect: () => setSheet("quit"),
        },
  ];

  return (
    <div className="relative flex h-full flex-col">
      <PageHeader
        sticky={false}
        back="/spaces"
        title={<Title of={hangout} />}
        actions={<More of={hangout} menu={menu} />}
      />
      <Scroller className="min-h-0 flex-1">
        <div className="mx-auto max-w-2xl px-4 pt-5 pb-8">
          <Card
            className={cn("flex flex-col gap-4", inside.length > 0 && "bg-lime text-[#17122b]")}
            data-testid="hangout-room"
          >
            <div>
              <p className="text-sm font-black opacity-70">
                {t(inside.length > 0 ? "hangout.open" : "hangout.closed")}
              </p>
              <p className="text-xl font-black" data-testid="hangout-inside-count">
                {inside.length > 0
                  ? t("hangouts.inside", { count: hangout.insideCount })
                  : t("hangout.nobody")}
              </p>
            </div>
            {inside.length > 0 && (
              <ul className="grid grid-cols-3 gap-2" data-testid="hangout-inside">
                {inside.map((member) => (
                  <li key={member.user.id}>
                    <VoiceTile
                      {...talkerOf(member.user, voices, myId)}
                      className="aspect-square ring-2 ring-ink"
                    />
                  </li>
                ))}
              </ul>
            )}
            {hangout.closed && <p className="text-sm font-bold">{t("hangout.shut")}</p>}
          </Card>

          <section className="mt-6">
            <h2 className="text-lg font-black">
              {t("hangout.members")}
              <span className="ml-2 text-sm text-ink-faint">{hangout.memberCount}</span>
            </h2>
            <ul className="mt-2 flex flex-col" data-testid="hangout-members">
              {members.map((member) => (
                <li key={member.user.id}>
                  <UserRow
                    user={member.user}
                    outlined
                    you={member.user.id === myId}
                    personRole={member.owner ? "owner" : undefined}
                    detail={member.inside ? t("hangout.insideNow") : undefined}
                    className="rounded-2xl px-2 py-2"
                    menu={[
                      ...(viewer.owner && member.user.id !== myId
                        ? [
                            {
                              label: t("common:people.giveOwner"),
                              icon: <Crown />,
                              onSelect: () => setConfirm({ kind: "transfer", member }),
                            },
                          ]
                        : []),
                      ...(member.removable
                        ? [
                            {
                              label: t("common:people.remove"),
                              icon: <UserMinus />,
                              danger: true,
                              onSelect: () => setConfirm({ kind: "remove", member }),
                            },
                          ]
                        : []),
                    ]}
                  />
                </li>
              ))}
            </ul>
            {asked.length > 0 && (
              <>
                <h3 className="mt-4 text-sm font-black text-ink-soft">{t("hangout.pending")}</h3>
                <ul className="mt-1 flex flex-col">
                  {asked.map(({ user, withdrawable }) => (
                    <li key={user.id}>
                      <UserRow
                        user={user}
                        outlined
                        className="rounded-2xl px-2 py-2"
                        detail={t("hangout.waiting")}
                        menu={
                          withdrawable
                            ? [
                                {
                                  label: t("hangout.withdraw"),
                                  icon: <UserMinus />,
                                  danger: true,
                                  onSelect: () =>
                                    change.mutate({
                                      call: () => calls.takeBack(hangoutId, user.id),
                                    }),
                                },
                              ]
                            : []
                        }
                      />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>
      </Scroller>
      {active ? (
        <VoiceBar active={active} />
      ) : (
        !hangout.closed && (
          <VoiceEntrance
            icon={<DoorOpen className="size-5" />}
            loading={entering}
            onClick={() => void enter()}
            data-testid="join-hangout"
          >
            {t(inside.length > 0 ? "hangout.join" : "hangout.joinFirst")}
          </VoiceEntrance>
        )
      )}

      <InviteSheet
        open={sheet === "invite"}
        onOpenChange={(open) => !open && setSheet(null)}
        room={{
          name: hangout.name,
          namespace: "spaces",
          links: groupLinks(inviteClient, group),
          subjectOf: ({ code }) => groupInviteSubject(code),
          friends: {
            lead: t("hangout.inviteBody"),
            taken: [...members, ...asked].map(({ user }) => user.id),
            invite: (userIds) => calls.ask(hangoutId, userIds),
          },
        }}
      />
      <HangoutForm
        open={sheet === "edit"}
        onOpenChange={(open) => !open && setSheet(null)}
        hangout={hangout}
      />
      <ConfirmDialog
        open={sheet === "quit" || sheet === "delete"}
        onOpenChange={(open) => !open && setSheet(null)}
        title={t(sheet === "delete" ? "confirm.hangoutDeleteTitle" : "confirm.hangoutQuitTitle")}
        description={t(
          sheet === "delete" ? "confirm.hangoutDeleteBody" : "confirm.hangoutQuitBody",
        )}
        confirmLabel={t(sheet === "delete" ? "hangout.delete" : "common:people.leave")}
        danger
        loading={part.isPending}
        onConfirm={() => part.mutate(sheet === "delete" ? "delete" : "quit")}
      />
      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={t(
          confirm?.kind === "transfer"
            ? "common:people.giveOwnerTitle"
            : "common:people.removeTitle",
          { name: nameOf({ user: confirm?.member.user }) },
        )}
        description={t(
          confirm?.kind === "transfer"
            ? "confirm.hangoutTransferBody"
            : "confirm.hangoutRemoveBody",
        )}
        confirmLabel={t(
          confirm?.kind === "transfer" ? "common:people.giveOwner" : "common:people.remove",
        )}
        danger={confirm?.kind === "remove"}
        loading={change.isPending}
        onConfirm={() => {
          if (!confirm) return;
          const userId = confirm.member.user.id;
          change.mutate({
            call: () =>
              confirm.kind === "transfer"
                ? calls.handOver(hangoutId, userId)
                : calls.remove(hangoutId, userId),
          });
        }}
      />
      {more.dialogs}
    </div>
  );
}
