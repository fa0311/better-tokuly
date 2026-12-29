import { useMutation, useQueryClient } from "@tanstack/react-query";
import { common, spaces } from "@tokuly/api";
import { AFTER } from "@tokuly/core/actions";
import { roomInviteSubject, roomLinks } from "@tokuly/core/invites";
import { answerHangout, forgetHangout, spacesKeys } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { router, Stack } from "expo-router";
import {
  Bell,
  BellOff,
  Crown,
  Ellipsis,
  Flag,
  LogOut,
  Mic,
  MicOff,
  Pencil,
  Trash2,
  UserMinus,
  UserPlus,
} from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { UserFace, UserName, UserRow, useNameOf } from "#/components/identity";
import { EmptyState, Gone, NotRead, notRead } from "#/components/page";
import { toast } from "#/components/toast";
import { useJustMade, useNextStep } from "#/features/engagement/next-step";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { roomInviteClient } from "#/features/invites/client";
import { InviteSheet } from "#/features/invites/sheet";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { AudioButton } from "#/features/voice/audio-button";
import { useVoice, useVoices, voice } from "#/features/voice/session";
import { errorMessage } from "#/lib/errors";
import { useJoinAsked } from "#/lib/join-asked";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import { hangoutClient, useHangout, useSpacesConfig } from "./data";
import { HangoutForm } from "./hangout-form";
import { ExitNotice } from "./room-states";
import { enterHangout } from "./session";

const Member = spaces.HangoutMemberState;

/** `/spaces/hangouts/<id>`: a hangout, its voice room and its members. */
export function HangoutScreen({ hangoutId }: { hangoutId: string }) {
  const query = useHangout(hangoutId);
  const exit = useVoice((state) =>
    state.exit?.kind === "hangout" && state.exit.id === hangoutId ? state.exit : null,
  );
  const hangout = query.data;
  return (
    <View className="flex-1 bg-bg" testID="hangout-screen">
      <Stack.Screen options={{ title: hangout ? `${hangout.emoji} ${hangout.name}`.trim() : "" }} />
      {exit ? (
        <ExitNotice exit={exit} />
      ) : notRead(query) ? (
        <NotRead query={query} />
      ) : !hangout ? (
        <Gone />
      ) : hangout.viewer?.state === Member.INVITED ? (
        <Invitation hangout={hangout} />
      ) : (
        <VoiceRoom hangout={hangout} />
      )}
    </View>
  );
}

/** An invitation to a hangout: who asked, and the answer. */
function Invitation({ hangout }: { hangout: spaces.Hangout }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const respond = async (accept: boolean) => {
    setBusy(true);
    try {
      const answered = await asAccount(() =>
        answerHangout(
          queryClient,
          hangout.id,
          hangoutClient().respondToHangoutInvite({ hangoutId: hangout.id, accept }),
        ),
      );
      if (!answered) return;
      if (accept) {
        say(SPACES_ANSWERS, "toast.hangoutJoined");
      } else {
        forgetHangout(queryClient, hangout.id);
        router.back();
      }
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "spaces" }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <EmptyState
      emoji={hangout.emoji || "🛋️"}
      title={t("hangout.invitedTitle", { name: nameOf({ user: hangout.owner }) })}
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
function VoiceRoom({ hangout }: { hangout: spaces.Hangout }) {
  const { t } = useTranslation("spaces");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const active = useVoice((state) =>
    state.active?.kind === "hangout" && state.active.id === hangout.id ? state.active : null,
  );
  const inside = active !== null;
  const voices = useVoices("hangout", hangout.id);
  const audioOff = useSpacesConfig().data?.audioEnabled === false;
  const [entering, setEntering] = useState(false);
  const members = hangout.members.filter((member) => member.state === Member.MEMBER);
  const here = members.filter((member) => member.inside);
  const pending = hangout.members.filter((member) => member.state === Member.INVITED);
  const myId = useMe()?.user?.id;
  const nameOf = useNameOf();
  const open = hangout.insideCount > 0;

  const viewer = hangout.viewer;
  const owner = Boolean(viewer?.owner);
  const [sheet, setSheet] = useState<"menu" | "invite" | "edit" | null>(null);
  const [reporting, setReporting] = useState(false);
  const next = useNextStep(AFTER.hangoutMade, { invite: () => setSheet("invite") });
  useJustMade(
    hangout.id,
    (step) => say(SPACES_ANSWERS, "toast.hangoutCreated", {}, step),
    () => next({ hangout: { id: hangout.id } }),
  );
  const fail = (error: unknown) => toast.error(errorMessage(error, { namespace: "spaces" }));
  /** A change that answers with the hangout as it is afterwards. */
  const change = useMutation({
    mutationFn: (run: { call(): Promise<{ hangout?: spaces.Hangout }>; said?(): void }) =>
      answerHangout(queryClient, hangout.id, run.call()),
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
      const done = await asAccount<unknown>(
        () =>
          kind === "quit"
            ? hangoutClient().quitHangout({ hangoutId: hangout.id })
            : hangoutClient().deleteHangout({ hangoutId: hangout.id }),
        owner,
      );
      if (!done) return;
    } catch (error) {
      return fail(error);
    }
    forgetHangout(queryClient, hangout.id);
    void queryClient.invalidateQueries({ queryKey: spacesKeys.hangouts });
    say(SPACES_ANSWERS, kind === "quit" ? "toast.hangoutQuit" : "toast.hangoutDeleted");
    router.back();
  };
  const takeOut = (member: spaces.HangoutMember) =>
    change.mutate({
      call: () =>
        hangoutClient().removeHangoutMember({
          hangoutId: hangout.id,
          userId: member.user?.id ?? "",
        }),
    });
  /** What the owner can do about another member. */
  const membership = (member: spaces.HangoutMember): SheetAction[] => {
    const name = nameOf({ user: member.user });
    return [
      {
        key: "give-owner",
        label: t("common:people.giveOwner"),
        icon: <Crown size={20} color={colors.ink} />,
        onPress: () =>
          void confirm({
            title: t("common:people.giveOwnerTitle", { name }),
            description: t("confirm.hangoutTransferBody"),
            confirmLabel: t("common:people.giveOwner"),
            onConfirm: () =>
              change.mutate({
                call: () =>
                  hangoutClient().transferHangout({
                    hangoutId: hangout.id,
                    userId: member.user?.id ?? "",
                  }),
              }),
          }),
      },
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
            onConfirm: () => takeOut(member),
          }),
      },
    ];
  };
  const menu: SheetAction[] = [
    ...(viewer?.canInvite
      ? [
          {
            key: "invite",
            label: t("hangout.invite"),
            icon: <UserPlus size={20} color={colors.ink} />,
            onPress: () => setSheet("invite"),
          },
        ]
      : []),
    ...(owner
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
      label: t(viewer?.muted ? "hangout.unmuteNotices" : "hangout.muteNotices"),
      icon: viewer?.muted ? (
        <Bell size={20} color={colors.ink} />
      ) : (
        <BellOff size={20} color={colors.ink} />
      ),
      onPress: () =>
        change.mutate({
          call: () =>
            hangoutClient().setHangoutMuted({ hangoutId: hangout.id, muted: !viewer?.muted }),
          said: () => say(SPACES_ANSWERS, viewer?.muted ? "toast.noticesOn" : "toast.noticesOff"),
        }),
    },
    ...(owner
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
      key: owner ? "delete" : "quit",
      label: t(owner ? "hangout.delete" : "common:people.leave"),
      icon: owner ? (
        <Trash2 size={20} color={colors.danger} />
      ) : (
        <LogOut size={20} color={colors.danger} />
      ),
      destructive: true,
      onPress: () =>
        void confirm({
          title: t(owner ? "confirm.hangoutDeleteTitle" : "confirm.hangoutQuitTitle"),
          description: t(owner ? "confirm.hangoutDeleteBody" : "confirm.hangoutQuitBody"),
          confirmLabel: t(owner ? "hangout.delete" : "common:people.leave"),
          danger: true,
          onConfirm: () => void part(owner ? "delete" : "quit"),
        }),
    },
  ];

  const enter = async () => {
    setEntering(true);
    await enterHangout(queryClient, hangout);
    setEntering(false);
  };
  useJoinAsked(hangout.id, !inside && viewer?.state === Member.MEMBER, () => void enter());

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1">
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
        </View>
        <View className="gap-2">
          <Text className="text-xs font-black tracking-wider text-ink-soft uppercase">
            {t("hangout.insideNow")}
          </Text>
          {here.length === 0 ? (
            <Text className="text-sm text-ink-soft">{t("hangout.nobody")}</Text>
          ) : (
            <View testID="hangout-inside" className="-mx-2 flex-row flex-wrap">
              {here.map((member) => {
                const id = member.user?.id ?? "";
                const speaking = voices.speaking.has(id);
                const muted = voices.connected.has(id) && !voices.open.has(id);
                return (
                  <View key={id} className="w-1/3 items-center gap-1.5 p-2">
                    <View
                      className="rounded-[22px] p-1"
                      style={{ backgroundColor: speaking ? colors.lime : "transparent" }}
                    >
                      <UserFace user={member.user} size="lg" outlined />
                      {muted && (
                        <View className="absolute -right-1 -bottom-1 size-6 items-center justify-center rounded-full border-2 border-ink bg-surface">
                          <MicOff size={13} color={colors["ink-soft"]} />
                        </View>
                      )}
                    </View>
                    <UserName user={member.user} size="sm" className="font-bold text-ink" />
                  </View>
                );
              })}
            </View>
          )}
        </View>
        <PeopleOf title={t("hangout.members")}>
          {members.map((member) => (
            <UserRow
              key={member.user?.id}
              user={member.user}
              you={member.user?.id === myId}
              personRole={member.owner ? "owner" : undefined}
              detail={member.inside ? t("hangout.insideNow") : undefined}
              menu={owner && member.user?.id !== myId ? membership(member) : []}
              menuBusy={change.isPending}
            />
          ))}
        </PeopleOf>
        {pending.length > 0 && (
          <PeopleOf title={t("hangout.pending")}>
            {pending.map((member) => (
              <UserRow
                key={member.user?.id}
                user={member.user}
                detail={t("hangout.waiting")}
                // The owner takes any invitation back; a member the ones they sent.
                menu={
                  owner || member.invitedById === myId
                    ? [
                        {
                          key: "withdraw",
                          label: t("hangout.withdraw"),
                          icon: <UserMinus size={20} color={colors.danger} />,
                          destructive: true,
                          onPress: () => takeOut(member),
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
      <View className="flex-row items-center gap-2 border-t border-line bg-surface px-4 pt-3 pb-2">
        {!inside ? (
          <View className="flex-1 gap-1">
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
            <Text className="text-center text-xs text-ink-soft">
              {audioOff ? t("audioOff") : tm("spaces.hangoutMicHint")}
            </Text>
          </View>
        ) : (
          <>
            <Button
              testID="hangout-leave"
              variant="ghost"
              icon={<LogOut size={16} color={colors.ink} />}
              onPress={() => void voice.leave()}
            >
              {t("hangout.leave")}
            </Button>
            <View className="flex-1 items-center">
              {active?.phase === "connected" ? (
                <AudioButton>
                  {({ label, disabled, onPress, icon }) => (
                    <IconButton
                      testID="room-audio"
                      label={label}
                      disabled={disabled}
                      onPress={onPress}
                      icon={icon(22, colors.ink)}
                    />
                  )}
                </AudioButton>
              ) : (
                <Text className="text-xs font-bold text-ink-soft">
                  {t(active?.phase === "reconnecting" ? "room.reconnecting" : "room.connecting")}
                </Text>
              )}
            </View>
            <Pressable
              testID="hangout-mic"
              accessibilityRole="button"
              accessibilityLabel={t(active?.micOn ? "room.mute" : "room.unmute")}
              accessibilityState={{ selected: Boolean(active?.micOn) }}
              onPress={() => void voice.toggleMicrophone()}
              className={`size-14 items-center justify-center rounded-full ${active?.micOn ? "bg-brand" : "bg-surface-2"}`}
              style={sticker(colors, "sm")}
            >
              {active?.micOn ? (
                <Mic size={24} color={colors["on-brand"]} />
              ) : (
                <MicOff size={24} color={colors.ink} />
              )}
            </Pressable>
          </>
        )}
      </View>
      <ActionSheet visible={sheet === "menu"} actions={menu} onClose={() => setSheet(null)} />
      <InviteSheet
        view={sheet === "invite" ? "invite" : undefined}
        onView={(view) => !view && setSheet(null)}
        room={{
          name: hangout.name,
          namespace: "spaces",
          links: roomLinks(roomInviteClient, "hangout", hangout.id),
          subjectOf: roomInviteSubject,
          friends: {
            lead: t("hangout.inviteBody"),
            taken: hangout.members.flatMap((member) => (member.user ? [member.user.id] : [])),
            invite: async (userIds) => {
              const { invitedCount } = await answerHangout(
                queryClient,
                hangout.id,
                hangoutClient().inviteToHangout({ hangoutId: hangout.id, userIds }),
              );
              return invitedCount;
            },
          },
        }}
      />
      <HangoutForm visible={sheet === "edit"} hangout={hangout} onClose={() => setSheet(null)} />
      <ReportSheet
        subject={reporting ? { type: common.SubjectType.SPACE, id: hangout.id } : null}
        onClose={() => setReporting(false)}
      />
    </SafeAreaView>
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
