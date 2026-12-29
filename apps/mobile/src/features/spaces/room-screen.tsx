import { useQueryClient } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import { shownAddress } from "@tokuly/core/hosts";
import {
  answerSpace,
  isModerator,
  onStage,
  patchSpace,
  STAGE_TOAST,
  sortStage,
} from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { router, Stack } from "expo-router";
import {
  Ban,
  Ellipsis,
  Hand,
  LogOut,
  Mic,
  MicOff,
  Pencil,
  Pin,
  Smile,
  UserPlus,
} from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { UserName, useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { HashtagLink } from "#/components/named-links";
import { Gone, NotRead, notRead } from "#/components/page";
import { EmojiPicker } from "#/features/emoji/picker";
import { AudioButton } from "#/features/voice/audio-button";
import { useVoice, useVoices, voice } from "#/features/voice/session";
import { useJoinAsked } from "#/lib/join-asked";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import { BurstLayer, EmojiRow, ROOM_EMOJI, sendBurst } from "./bursts";
import { spaceClient, useParticipants, useSpace, useSpacesConfig } from "./data";
import { LiveMark } from "./parts";
import { AudienceTile, PersonSheet, StageTile, useRoomAction } from "./people";
import { BansSheet, InvitesSheet, PinSheet } from "./room-sheets";
import { EndedRoom, ExitNotice, SpaceShare, UpcomingRoom } from "./room-states";
import { enterSpace, expectEnd, roleChanged } from "./session";
import { SpaceForm } from "./space-form";
import { useSpaceTopic } from "./topic";

const Role = spaces.SpaceRole;
const Filter = spaces.ParticipantFilter;

/** `/spaces/<id>`: a room, whatever its state, followed live while it is open. */
export function SpaceScreen({ spaceId }: { spaceId: string }) {
  const query = useSpace(spaceId);
  useSpaceTopic(spaceId);
  const exit = useVoice((state) =>
    state.exit?.kind === "space" && state.exit.id === spaceId ? state.exit : null,
  );
  const space = query.data;
  return (
    <View className="flex-1 bg-bg" testID="space-screen">
      <Stack.Screen options={{ title: space?.title ?? "" }} />
      {exit ? (
        <ExitNotice exit={exit} />
      ) : notRead(query) ? (
        <NotRead query={query} />
      ) : !space ? (
        <Gone />
      ) : space.state === spaces.SpaceState.LIVE ? (
        <LiveRoom space={space} />
      ) : space.state === spaces.SpaceState.SCHEDULED ? (
        <UpcomingRoom space={space} />
      ) : (
        <EndedRoom space={space} />
      )}
    </View>
  );
}

/** The top of a live room: what it is about, its pin, how many are inside. */
function RoomHeader({ space }: { space: spaces.Space }) {
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  const pin = space.pin;
  return (
    <View className="gap-2 pb-4">
      <View className="flex-row items-center gap-2">
        <LiveMark />
        <Text className="text-xs font-bold text-ink-soft">
          {t("room.listenerCount", { count: space.listenerCount })}
        </Text>
      </View>
      <Text className="text-2xl leading-8 font-black text-ink">{space.title}</Text>
      {space.tags.length > 0 && (
        <Text className="text-sm">
          {space.tags.map((tag, index) => (
            <Text key={tag}>
              {index > 0 ? "  " : ""}
              <HashtagLink tag={tag} scope="spaces" />
            </Text>
          ))}
        </Text>
      )}
      {pin && (pin.text || pin.url) && (
        <Pressable
          testID="space-pin"
          accessibilityRole={pin.url ? "link" : "text"}
          disabled={!pin.url}
          onPress={() => void Linking.openURL(pin.url)}
          className="flex-row gap-2 rounded-2xl bg-sun/30 px-3 py-2.5"
        >
          <Pin size={16} color={colors.ink} />
          <View className="flex-1">
            {pin.text ? <Text className="text-sm font-bold text-ink">{pin.text}</Text> : null}
            {pin.url ? (
              <Text numberOfLines={1} className="text-xs font-bold text-brand">
                {shownAddress(pin.url)}
              </Text>
            ) : null}
          </View>
        </Pressable>
      )}
    </View>
  );
}

/** A live room: the stage, the hands and the audience, and the controls of the person inside. */
function LiveRoom({ space }: { space: spaces.Space }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const spaceId = space.id;
  const active = useVoice((state) =>
    state.active?.kind === "space" && state.active.id === spaceId ? state.active : null,
  );
  const inside = active !== null;
  const voices = useVoices("space", spaceId);
  const config = useSpacesConfig().data;
  const audioOff = config?.audioEnabled === false;
  const run = useRoomAction(spaceId);
  const [entering, setEntering] = useState(false);
  const [person, setPerson] = useState<spaces.SpaceParticipant | null>(null);
  const [sheet, setSheet] = useState<
    "emoji" | "more-emoji" | "menu" | "leave" | "invites" | "pin" | "edit" | "bans" | null
  >(null);

  // The server's word, kept current by its events: a hand-over changes the host but not the stage.
  const role = space.viewer?.role ?? Role.LISTENER;
  const moderator = isModerator(role);
  const staged = onStage(role);
  // Asked once the server has the person in: the join and the first read would otherwise race.
  // A moderator sees who is there from outside too.
  const listed = moderator || (inside && Boolean(space.viewer?.inside));
  const hands = useParticipants(spaceId, Filter.HANDS, moderator);
  const audience = useParticipants(spaceId, Filter.AUDIENCE, listed);
  const handRaised = Boolean(space.viewer?.handRaised);

  const enter = async () => {
    setEntering(true);
    await enterSpace(queryClient, space);
    setEntering(false);
  };
  useJoinAsked(spaceId, !inside, () => void enter());
  const leave = async () => {
    await voice.leave();
    router.back();
  };
  const end = async () => {
    expectEnd(spaceId);
    await run(
      async () => {
        await answerSpace(queryClient, spaceId, spaceClient().endSpace({ spaceId }));
        await voice.leave();
      },
      () => say(SPACES_ANSWERS, "toast.ended"),
    );
  };
  const askLeave = () => {
    if (role !== Role.HOST) return void leave();
    setSheet("leave");
  };
  const setHand = (raised: boolean) =>
    run(async () => {
      await spaceClient().setHandRaised({ spaceId, raised });
      patchSpace(queryClient, spaceId, (loaded) =>
        loaded.viewer ? { ...loaded, viewer: { ...loaded.viewer, handRaised: raised } } : loaded,
      );
    });
  const answerInvite = (accept: boolean) =>
    run(
      async () => {
        const { me } = await spaceClient().respondToStageInvite({ spaceId, accept });
        patchSpace(queryClient, spaceId, (loaded) =>
          loaded.viewer
            ? {
                ...loaded,
                viewer: {
                  ...loaded.viewer,
                  stageInvited: false,
                  handRaised: false,
                  role: me?.role ?? loaded.viewer.role,
                },
              }
            : loaded,
        );
        if (me && onStage(me.role)) roleChanged(spaceId, me.role);
      },
      accept
        ? () => say(SPACES_ANSWERS, "toast.youAreOnStage", {}, { id: STAGE_TOAST })
        : undefined,
    );
  const stepDown = () =>
    run(
      async () => {
        await spaceClient().moveToAudience({ spaceId, userId: "" });
        patchSpace(queryClient, spaceId, (loaded) =>
          loaded.viewer ? { ...loaded, viewer: { ...loaded.viewer, role: Role.LISTENER } } : loaded,
        );
        roleChanged(spaceId, Role.LISTENER);
      },
      () => say(SPACES_ANSWERS, "toast.backToAudience", {}, { id: STAGE_TOAST }),
    );

  // In a public room anyone inside may bring friends; otherwise that is the moderators' call.
  const mayInvite = moderator || (inside && space.audience === spaces.SpaceAudience.PUBLIC);
  const menu: SheetAction[] = [
    ...(mayInvite
      ? [
          {
            key: "invite",
            label: t("menu.invite"),
            icon: <UserPlus size={20} color={colors.ink} />,
            onPress: () => setSheet("invites"),
          },
        ]
      : []),
    ...(moderator
      ? [
          {
            key: "pin",
            label: t("menu.pin"),
            icon: <Pin size={20} color={colors.ink} />,
            onPress: () => setSheet("pin"),
          },
        ]
      : []),
    ...(role === Role.HOST
      ? [
          {
            key: "edit",
            label: t("menu.edit"),
            icon: <Pencil size={20} color={colors.ink} />,
            onPress: () => setSheet("edit"),
          },
        ]
      : []),
    ...(moderator
      ? [
          {
            key: "bans",
            label: t("menu.bans"),
            icon: <Ban size={20} color={colors.ink} />,
            onPress: () => setSheet("bans"),
          },
        ]
      : []),
    ...(inside && staged && role !== Role.HOST
      ? [{ key: "step-down", label: t("menu.stepDown"), onPress: () => void stepDown() }]
      : []),
    ...(role === Role.HOST
      ? [
          {
            key: "end",
            label: t("menu.end"),
            destructive: true,
            onPress: () =>
              void confirm({
                title: t("confirm.endTitle"),
                description: t("confirm.endBody"),
                confirmLabel: t("menu.end"),
                danger: true,
                onConfirm: () => void end(),
              }),
          },
        ]
      : []),
  ];

  const more = menu.length > 0 && (
    <RoundControl
      testID="space-menu"
      label={t("room.more")}
      on={false}
      onPress={() => setSheet("menu")}
      icon={<Ellipsis size={22} color={colors.ink} />}
    />
  );
  const stage = sortStage(space.stage);
  const listeners = audience.people;
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1">
      <ScrollView contentContainerClassName="px-4 pt-3 pb-8">
        <RoomHeader space={space} />
        <SpaceShare space={space} report={role !== Role.HOST} />
        {space.viewer?.stageInvited && inside && (
          <View
            testID="stage-invitation"
            className="mb-4 gap-3 rounded-card bg-lime/50 p-4"
            style={sticker(colors, "sm")}
          >
            <Text className="text-base font-black text-ink">{t("room.stageInvite")}</Text>
            <View className="flex-row gap-2">
              <Button testID="stage-accept" size="sm" onPress={() => void answerInvite(true)}>
                {t("room.stageAccept")}
              </Button>
              <Button size="sm" variant="ghost" onPress={() => void answerInvite(false)}>
                {t("room.stageDecline")}
              </Button>
            </View>
          </View>
        )}
        <Text className="pb-1 text-xs font-black tracking-wider text-ink-soft uppercase">
          {t("room.stage")} {space.stage.length}/{space.maxSpeakers || config?.maxSpeakers || 10}
        </Text>
        {stage.length === 0 ? (
          <Text className="pb-4 text-sm text-ink-soft">{tm("spaces.stageEmpty")}</Text>
        ) : (
          <View testID="space-stage" className="-mx-2 flex-row flex-wrap pb-4">
            {stage.map((participant) => (
              <StageTile
                key={participant.user?.id}
                participant={participant}
                voices={voices}
                onOpen={() => setPerson(participant)}
              />
            ))}
          </View>
        )}
        {moderator && notRead(hands.paging) && (
          <NotRead compact query={hands.paging} namespace="spaces" loading={null} />
        )}
        {moderator && hands.people.length > 0 && (
          <View testID="space-hands" className="gap-2 pb-4">
            <Text className="text-xs font-black tracking-wider text-ink-soft uppercase">
              {t("room.hands")}
            </Text>
            {hands.people.map((participant) => (
              <View
                key={participant.user?.id}
                className="flex-row items-center gap-3 rounded-2xl bg-surface px-3 py-2"
              >
                <Text className="text-lg">✋</Text>
                <UserName user={participant.user} size="sm" className="font-bold text-ink" />
                <Button
                  size="sm"
                  testID="hand-bring-up"
                  onPress={() =>
                    void run(
                      () =>
                        spaceClient().inviteToStage({
                          spaceId,
                          userId: participant.user?.id ?? "",
                        }),
                      () =>
                        say(SPACES_ANSWERS, "toast.onStage", {
                          name: nameOf({ user: participant.user }),
                        }),
                    )
                  }
                >
                  {t("room.bringUp")}
                </Button>
              </View>
            ))}
          </View>
        )}
        <Text className="pb-1 text-xs font-black tracking-wider text-ink-soft uppercase">
          {t("room.audience")}
        </Text>
        {inside || moderator ? (
          <>
            <View testID="space-audience" className="-mx-1.5 flex-row flex-wrap">
              {listeners.map((participant) => (
                <AudienceTile
                  key={participant.user?.id}
                  participant={participant}
                  onOpen={() => setPerson(participant)}
                />
              ))}
            </View>
            <LoadMore query={audience.paging} />
            {audience.hiddenCount > 0 ? (
              <Text className="pt-2 text-xs font-bold text-ink-soft">
                {t(listeners.length ? "room.hiddenMore" : "room.hiddenOnly", {
                  count: audience.hiddenCount,
                })}
              </Text>
            ) : notRead(audience.paging) ? (
              <NotRead compact query={audience.paging} namespace="spaces" loading={null} />
            ) : listeners.length === 0 ? (
              <Text className="text-sm text-ink-soft">{t("room.audienceEmpty")}</Text>
            ) : null}
          </>
        ) : (
          <Text className="text-sm text-ink-soft">
            {t("room.audienceOutside", { count: space.listenerCount })}
          </Text>
        )}
      </ScrollView>
      <BurstLayer spaceId={spaceId} />
      <View className="gap-2 border-t border-line bg-surface px-4 pt-3 pb-2">
        {!inside ? (
          <>
            <View className="flex-row items-center gap-2">
              <View className="flex-1">
                <Button
                  testID="space-join"
                  size="lg"
                  block
                  loading={entering}
                  disabled={audioOff}
                  onPress={() => void enter()}
                >
                  {t(space.viewer?.inside || moderator ? "room.rejoin" : "room.join")}
                </Button>
              </View>
              {more}
            </View>
            <Text className="text-center text-xs text-ink-soft">
              {audioOff ? t("audioOff") : t("room.joinHint")}
            </Text>
          </>
        ) : (
          <View className="flex-row items-center gap-2">
            <Button
              testID="space-leave"
              variant="ghost"
              icon={<LogOut size={16} color={colors.ink} />}
              onPress={askLeave}
            >
              {t("common:people.leave")}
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
            {staged ? (
              <RoundControl
                testID="space-mic"
                label={t(active?.micOn ? "room.mute" : "room.unmute")}
                on={Boolean(active?.micOn)}
                onPress={() => void voice.toggleMicrophone()}
                icon={
                  active?.micOn ? (
                    <Mic size={22} color={colors["on-brand"]} />
                  ) : (
                    <MicOff size={22} color={colors.ink} />
                  )
                }
              />
            ) : (
              <RoundControl
                testID="space-hand"
                label={t(handRaised ? "room.handDown" : "room.handUp")}
                on={handRaised}
                onPress={() => void setHand(!handRaised)}
                icon={<Hand size={22} color={handRaised ? colors["on-brand"] : colors.ink} />}
              />
            )}
            <RoundControl
              testID="space-react"
              label={t("room.reactions")}
              on={false}
              onPress={() => setSheet("emoji")}
              icon={<Smile size={22} color={colors.ink} />}
            />
            {more}
          </View>
        )}
      </View>
      <ActionSheet
        visible={sheet === "emoji"}
        title={t("room.reactions")}
        actions={[]}
        onClose={() => setSheet(null)}
      >
        <EmojiRow
          spaceId={spaceId}
          onSent={() => setSheet(null)}
          onMore={() => setSheet("more-emoji")}
        />
      </ActionSheet>
      <EmojiPicker
        visible={sheet === "more-emoji"}
        once
        {...ROOM_EMOJI}
        onPick={(emoji) => sendBurst(spaceId, emoji)}
        onClose={() => setSheet(null)}
      />
      <ActionSheet visible={sheet === "menu"} actions={menu} onClose={() => setSheet(null)} />
      <InvitesSheet
        space={space}
        moderator={moderator}
        visible={sheet === "invites"}
        onClose={() => setSheet(null)}
      />
      <PinSheet space={space} visible={sheet === "pin"} onClose={() => setSheet(null)} />
      <SpaceForm space={space} visible={sheet === "edit"} onClose={() => setSheet(null)} />
      <BansSheet space={space} visible={sheet === "bans"} onClose={() => setSheet(null)} />
      <ActionSheet
        visible={sheet === "leave"}
        title={t("hostLeave.title")}
        description={t("hostLeave.body", {
          minutes: Math.ceil((config?.hostGraceSeconds || 180) / 60),
        })}
        actions={[
          { key: "leave", label: t("hostLeave.leave"), onPress: () => void leave() },
          {
            key: "end",
            label: t("hostLeave.end"),
            destructive: true,
            onPress: () => void end(),
          },
        ]}
        onClose={() => setSheet(null)}
      />
      <PersonSheet space={space} participant={person} onClose={() => setPerson(null)} />
    </SafeAreaView>
  );
}

/** A round control of the bottom bar: filled while it is on. */
function RoundControl({
  icon,
  label,
  on,
  onPress,
  testID,
}: {
  icon: ReactNode;
  label: string;
  on: boolean;
  onPress(): void;
  testID: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: on }}
      onPress={onPress}
      hitSlop={4}
      className={`size-12 items-center justify-center rounded-full ${on ? "bg-brand" : "bg-surface-2"}`}
      style={on ? sticker(colors, "sm") : undefined}
    >
      {icon}
    </Pressable>
  );
}
