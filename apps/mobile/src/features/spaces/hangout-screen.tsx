import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type chat, common } from "@tokuly/api";
import { AFTER } from "@tokuly/core/actions";
import { groupInviteSubject, groupLinks } from "@tokuly/core/chat";
import type { Hangout, HangoutPerson } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { talkerOf } from "@tokuly/core/voice";
import { router, Stack } from "expo-router";
import {
  Bell,
  BellOff,
  Crown,
  Ellipsis,
  Flag,
  LogOut,
  Pencil,
  Trash2,
  UserMinus,
  UserPlus,
} from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { UserRow, useNameOf } from "#/components/identity";
import { EmptyState, NotRead } from "#/components/page";
import { toast } from "#/components/toast";
import { inviteClient } from "#/features/chat/data";
import { useJustMade, useNextStep } from "#/features/engagement/next-step";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { InviteSheet } from "#/features/invites/sheet";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { VoiceBar, VoiceEntrance } from "#/features/voice/bar";
import { useVoice, useVoices, voice } from "#/features/voice/session";
import { VoiceTile } from "#/features/voice/tile";
import { errorMessage } from "#/lib/errors";
import { useJoinAsked } from "#/lib/join-asked";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import { useHangout, useHangoutCalls, useSpacesConfig } from "./data";
import { HangoutForm } from "./hangout-form";
import { ExitNotice } from "./room-states";
import { enterHangout } from "./session";

/** `/spaces/hangouts/<id>`: a hangout, its voice room and its members. */
export function HangoutScreen({ hangoutId }: { hangoutId: string }) {
  const { hangout, invitation, room, group, reads } = useHangout(hangoutId);
  const exit = useVoice((state) =>
    state.exit?.kind === "hangout" && state.exit.id === hangoutId ? state.exit : null,
  );
  return (
    <View className="flex-1 bg-bg" testID="hangout-screen">
      <Stack.Screen options={{ title: room ? `${room.emoji} ${room.name}`.trim() : "" }} />
      {exit ? (
        <ExitNotice exit={exit} />
      ) : invitation ? (
        <Invitation invitation={invitation} />
      ) : hangout && group ? (
        <VoiceRoom hangout={hangout} group={group} />
      ) : (
        <NotRead query={reads} namespace="spaces" />
      )}
    </View>
  );
}

/** An invitation to a hangout: who asked, and the answer. */
function Invitation({ invitation }: { invitation: chat.GroupInvitation }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  const calls = useHangoutCalls();
  const [busy, setBusy] = useState(false);
  const respond = async (accept: boolean) => {
    setBusy(true);
    try {
      const answered = await asAccount(() =>
        calls.answer(invitation.conversationId, accept).then(() => true),
      );
      if (!answered) return;
      if (accept) say(SPACES_ANSWERS, "toast.hangoutJoined");
      else router.back();
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "spaces" }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <EmptyState
      emoji={invitation.emoji || "🛋️"}
      title={t("hangout.invitedTitle", {
        name: nameOf({ user: invitation.invitedBy ?? invitation.owner }),
      })}
      body={t("hangout.invitedBody")}
      action={
        <View className="flex-row gap-2">
          <Button testID="hangout-accept" loading={busy} onPress={() => void respond(true)}>
            {t("hangouts.accept")}
          </Button>
          <Button variant="ghost" disabled={busy} onPress={() => void respond(false)}>
            {t("hangouts.decline")}
          </Button>
        </View>
      }
    />
  );
}

/** A member's hangout: who is inside (lit while they talk), everyone in it, and the way in. */
function VoiceRoom({ hangout, group }: { hangout: Hangout; group: chat.Conversation }) {
  const { t } = useTranslation("spaces");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const calls = useHangoutCalls();
  const active = useVoice((state) =>
    state.active?.kind === "hangout" && state.active.id === hangout.id ? state.active : null,
  );
  const inside = active !== null;
  const voices = useVoices("hangout", hangout.id);
  const audioOff = useSpacesConfig().data?.audioEnabled === false;
  const [entering, setEntering] = useState(false);
  const { members, asked, viewer } = hangout;
  const here = members.filter((member) => member.inside);
  const myId = useMe()?.user?.id;
  const nameOf = useNameOf();
  const open = hangout.insideCount > 0;

  const [sheet, setSheet] = useState<"menu" | "invite" | "edit" | null>(null);
  const [reporting, setReporting] = useState(false);
  const next = useNextStep(AFTER.hangoutMade, { invite: () => setSheet("invite") });
  useJustMade(
    hangout.id,
    (step) => say(SPACES_ANSWERS, "toast.hangoutCreated", {}, step),
    () => next({ hangout: { id: hangout.id } }),
  );
  const fail = (error: unknown) => toast.error(errorMessage(error, { namespace: "spaces" }));
  const change = useMutation({
    mutationFn: (run: { call(): Promise<unknown>; said?(): void }) => run.call(),
    onSuccess: (_response, run) => {
      setSheet(null);
      run.said?.();
    },
    onError: fail,
  });
  /** Leaving the group for good, one way or the other. */
  const part = async (kind: "quit" | "delete") => {
    const owner = currentAccount();
    try {
      if (inside) await voice.leave();
      const done = await asAccount(
        () => (kind === "quit" ? calls.quit(hangout.id) : calls.close(hangout.id)).then(() => true),
        owner,
      );
      if (!done) return;
    } catch (error) {
      return fail(error);
    }
    say(SPACES_ANSWERS, kind === "quit" ? "toast.hangoutQuit" : "toast.hangoutDeleted");
    router.back();
  };
  /** What can be done about another member. */
  const membership = (member: HangoutPerson): SheetAction[] => {
    const name = nameOf({ user: member.user });
    const { id } = member.user;
    return [
      ...(viewer.owner && id !== myId
        ? [
            {
              key: "give-owner",
              label: t("common:people.giveOwner"),
              icon: <Crown size={20} color={colors.ink} />,
              onPress: () =>
                void confirm({
                  title: t("common:people.giveOwnerTitle", { name }),
                  description: t("confirm.hangoutTransferBody"),
                  confirmLabel: t("common:people.giveOwner"),
                  onConfirm: () => change.mutate({ call: () => calls.handOver(hangout.id, id) }),
                }),
            },
          ]
        : []),
      ...(member.removable
        ? [
            {
              key: "remove",
              label: t("common:people.remove"),
              icon: <UserMinus size={20} color={colors.danger} />,
              destructive: true,
              onPress: () =>
                void confirm({
                  title: t("common:people.removeTitle", { name }),
                  description: t("confirm.hangoutRemoveBody"),
                  confirmLabel: t("common:people.remove"),
                  danger: true,
                  onConfirm: () => change.mutate({ call: () => calls.remove(hangout.id, id) }),
                }),
            },
          ]
        : []),
    ];
  };
  const menu: SheetAction[] = [
    ...(viewer.canInvite
      ? [
          {
            key: "invite",
            label: t("hangout.invite"),
            icon: <UserPlus size={20} color={colors.ink} />,
            onPress: () => setSheet("invite"),
          },
        ]
      : []),
    ...(viewer.manages
      ? [
          {
            key: "edit",
            label: t("hangout.edit"),
            icon: <Pencil size={20} color={colors.ink} />,
            onPress: () => setSheet("edit"),
          },
        ]
      : []),
    {
      key: "notices",
      label: t(viewer.muted ? "hangout.unmuteNotices" : "hangout.muteNotices"),
      icon: viewer.muted ? (
        <Bell size={20} color={colors.ink} />
      ) : (
        <BellOff size={20} color={colors.ink} />
      ),
      onPress: () =>
        change.mutate({
          call: () => calls.mute(hangout.id, !viewer.muted),
          said: () => say(SPACES_ANSWERS, viewer.muted ? "toast.noticesOn" : "toast.noticesOff"),
        }),
    },
    ...(viewer.owner
      ? []
      : [
          {
            key: "report",
            label: t("engagement:report.action"),
            icon: <Flag size={20} color={colors.ink} />,
            onPress: () => setReporting(true),
          },
        ]),
    {
      key: viewer.canClose ? "delete" : "quit",
      label: t(viewer.canClose ? "hangout.delete" : "common:people.leave"),
      icon: viewer.canClose ? (
        <Trash2 size={20} color={colors.danger} />
      ) : (
        <LogOut size={20} color={colors.danger} />
      ),
      destructive: true,
      onPress: () =>
        void confirm({
          title: t(viewer.canClose ? "confirm.hangoutDeleteTitle" : "confirm.hangoutQuitTitle"),
          description: t(viewer.canClose ? "confirm.hangoutDeleteBody" : "confirm.hangoutQuitBody"),
          confirmLabel: t(viewer.canClose ? "hangout.delete" : "common:people.leave"),
          danger: true,
          onConfirm: () => void part(viewer.canClose ? "delete" : "quit"),
        }),
    },
  ];

  const enter = async () => {
    setEntering(true);
    await enterHangout(queryClient, hangout);
    setEntering(false);
  };
  useJoinAsked(hangout.id, !inside && !hangout.closed, () => void enter());

  return (
    <View className="flex-1">
      <ScrollView contentContainerClassName="gap-5 px-4 pt-4 pb-8">
        <View className="items-center gap-2">
          <View
            className={`size-24 items-center justify-center rounded-[28px] ${open ? "bg-lime" : "bg-surface-2"}`}
            style={sticker(colors)}
          >
            <Text className="text-5xl">{hangout.emoji || "🛋️"}</Text>
          </View>
          <Text className="text-2xl font-black text-ink">{hangout.name}</Text>
          <Text className={`text-sm font-black ${open ? "text-success" : "text-ink-soft"}`}>
            {open ? t("hangout.open") : t("hangout.closed")}
          </Text>
          {hangout.closed && (
            <Text className="text-center text-sm font-bold text-ink-soft">{t("hangout.shut")}</Text>
          )}
        </View>
        <View className="gap-2">
          <Text className="text-xs font-black tracking-wider text-ink-soft uppercase">
            {t("hangout.insideNow")}
          </Text>
          {here.length === 0 ? (
            <Text className="text-sm text-ink-soft">{t("hangout.nobody")}</Text>
          ) : (
            <View testID="hangout-inside" className="-mx-1 flex-row flex-wrap">
              {here.map((member) => {
                return (
                  <View key={member.user.id} className="w-1/3 p-1">
                    <VoiceTile
                      {...talkerOf(member.user, voices, myId)}
                      className="aspect-square border-2 border-ink"
                    />
                  </View>
                );
              })}
            </View>
          )}
        </View>
        <PeopleOf title={t("hangout.members")}>
          {members.map((member) => (
            <UserRow
              key={member.user.id}
              user={member.user}
              you={member.user.id === myId}
              personRole={member.owner ? "owner" : undefined}
              detail={member.inside ? t("hangout.insideNow") : undefined}
              menu={membership(member)}
              menuBusy={change.isPending}
            />
          ))}
        </PeopleOf>
        {asked.length > 0 && (
          <PeopleOf title={t("hangout.pending")}>
            {asked.map(({ user, withdrawable }) => (
              <UserRow
                key={user.id}
                user={user}
                detail={t("hangout.waiting")}
                menu={
                  withdrawable
                    ? [
                        {
                          key: "withdraw",
                          label: t("hangout.withdraw"),
                          icon: <UserMinus size={20} color={colors.danger} />,
                          destructive: true,
                          onPress: () =>
                            change.mutate({ call: () => calls.takeBack(hangout.id, user.id) }),
                        },
                      ]
                    : []
                }
                menuBusy={change.isPending}
              />
            ))}
          </PeopleOf>
        )}
        <Button
          testID="hangout-menu"
          variant="ghost"
          icon={<Ellipsis size={16} color={colors.ink} />}
          onPress={() => setSheet("menu")}
        >
          {t("room.more")}
        </Button>
      </ScrollView>
      {active ? (
        <VoiceBar active={active} />
      ) : (
        !hangout.closed && (
          <VoiceEntrance hint={audioOff ? t("audioOff") : tm("spaces.hangoutMicHint")}>
            <Button
              testID="hangout-join"
              size="lg"
              block
              loading={entering}
              disabled={audioOff}
              onPress={() => void enter()}
            >
              {t(open ? "hangout.join" : "hangout.joinFirst")}
            </Button>
          </VoiceEntrance>
        )
      )}
      <ActionSheet visible={sheet === "menu"} actions={menu} onClose={() => setSheet(null)} />
      <InviteSheet
        at={sheet === "invite" ? "invite" : undefined}
        onClose={() => setSheet(null)}
        room={{
          name: hangout.name,
          namespace: "spaces",
          links: groupLinks(inviteClient, group),
          subjectOf: ({ code }) => groupInviteSubject(code),
          friends: {
            lead: t("hangout.inviteBody"),
            taken: [...members, ...asked].map(({ user }) => user.id),
            invite: (userIds) => calls.ask(hangout.id, userIds),
          },
        }}
      />
      <HangoutForm visible={sheet === "edit"} hangout={hangout} onClose={() => setSheet(null)} />
      <ReportSheet
        subject={reporting ? { type: common.SubjectType.SPACE, id: hangout.id } : null}
        onClose={() => setReporting(false)}
      />
    </View>
  );
}

function PeopleOf({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-2">
      <Text className="text-xs font-black tracking-wider text-ink-soft uppercase">{title}</Text>
      <View className="overflow-hidden rounded-card bg-surface">{children}</View>
    </View>
  );
}
