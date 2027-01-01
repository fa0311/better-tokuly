import { useQueryClient } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import { shownAddress } from "@tokuly/core/hosts";
import {
  answerSpace,
  inTheirPlaces,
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
  ChevronDown,
  Ellipsis,
  Hand,
  Pencil,
  Pin,
  Power,
  Smile,
  UserPlus,
} from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { UserRow, useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { HashtagLink } from "#/components/named-links";
import { Gone, NotRead, notRead } from "#/components/page";
import { RowBlock, Section } from "#/components/row";
import { ScrollView } from "#/components/scroll-view";
import { EmojiPicker } from "#/features/emoji/picker";
import { useSlotActions } from "#/features/engagement/action-tiles";
import { useRoomOnMap } from "#/features/engagement/show-on-map";
import { VoiceBar, VoiceButton, VoiceEntrance } from "#/features/voice/bar";
import { useVoice, useVoices, voice } from "#/features/voice/session";
import { useJoinAsked } from "#/lib/join-asked";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { BurstLayer, EmojiRow, ROOM_EMOJI, sendBurst } from "./bursts";
import { spaceClient, useFriendsInRooms, useParticipants, useSpace, useSpacesConfig } from "./data";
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
  const { t } = useTranslation("spaces");
  const query = useSpace(spaceId);
  useSpaceTopic(spaceId);
  const exit = useVoice((state) =>
    state.exit?.kind === "space" && state.exit.id === spaceId ? state.exit : null,
  );
  const space = query.data;
  // Live, the room itself lets in who pressed 入る. One that is not lets nobody in, later neither.
  useJoinAsked(
    spaceId,
    space && space.state !== spaces.SpaceState.LIVE && !query.isFetching ? false : undefined,
  );
  const toList = <Button onPress={() => router.replace("/spaces")}>{t("exit.toList")}</Button>;
  return (
    <View className="flex-1 bg-bg" testID="space-screen">
      <Stack.Screen options={{ title: space?.title ?? (query.isPending ? "" : t("title")) }} />
      {exit ? (
        <ExitNotice exit={exit} />
      ) : notRead(query) ? (
        <NotRead query={query} gone={toList} namespace="spaces" />
      ) : !space ? (
        <Gone action={toList} />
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
      <Heading level={1}>{space.title}</Heading>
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
  const [places, setPlaces] = useState<string[]>([]);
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
      ? [
          {
            key: "step-down",
            label: t("menu.stepDown"),
            icon: <ChevronDown size={20} color={colors.ink} />,
            onPress: () => void stepDown(),
          },
        ]
      : []),
    ...(role === Role.HOST
      ? [
          {
            key: "end",
            label: t("menu.end"),
            icon: <Power size={20} color={colors["word-danger"]} />,
            destructive: true,
            onPress: () =>
              void confirm({
                title: t("confirm.endTitle"),
                description: t("confirm.endBody"),
                confirmLabel: t("menu.end"),
                danger: true,
                send: () => end(),
              }),
          },
        ]
      : []),
  ];

  const inRooms = useFriendsInRooms();
  const onMap = useSlotActions(
    useRoomOnMap(
      { id: spaceId },
      [
        ...space.stage,
        ...audience.people,
        ...(inRooms.data ?? []).filter(({ place }) => place.id === spaceId),
      ].flatMap(({ user }) => user?.id ?? []),
    ),
    {},
  );

  const stage = sortStage(space.stage);
  const listeners = inTheirPlaces(audience.people, places);
  const drawn = listeners.map((entry) => entry.user?.id ?? "");
  if (drawn.join() !== places.join()) setPlaces(drawn);
  return (
    <View className="flex-1">
      <ScrollView testID="space-room" contentContainerClassName="px-4 pt-3 pb-8">
        <RoomHeader space={space} />
        <SpaceShare space={space} report={role !== Role.HOST} actions={onMap} />
        <View className="pb-1">
          <Heading
            level={4}
            action={`${space.stage.length}/${space.maxSpeakers || config?.maxSpeakers || 10}`}
          >
            {t("room.stage")}
          </Heading>
        </View>
        {stage.length === 0 ? (
          <Text className="pb-4 text-sm text-ink-soft">{tm("spaces.stageEmpty")}</Text>
        ) : (
          <View testID="space-stage" className="-mx-1 flex-row flex-wrap pb-4">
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
        {/* Always there, one row high: hands come and go while the audience under them is being pressed. */}
        {moderator && (
          <View className="pb-4">
            <Section
              testID="space-hands"
              title={`✋ ${t("room.hands")}`}
              action={hands.people.length > 0 ? String(hands.people.length) : undefined}
            >
              <View className="min-h-[60px] justify-center">
                {notRead(hands.paging) ? (
                  <NotRead compact query={hands.paging} namespace="spaces" loading={null} />
                ) : hands.people.length === 0 ? (
                  <Text className="px-4 text-sm text-ink-soft">{t("room.handsEmpty")}</Text>
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {hands.people.map((participant) => (
                      <RowBlock card key={participant.user?.id} className="w-72">
                        <UserRow user={participant.user} size="sm" hideHandle outlined>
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
                        </UserRow>
                      </RowBlock>
                    ))}
                  </ScrollView>
                )}
              </View>
            </Section>
          </View>
        )}
        <View className="pb-1">
          <Heading level={4}>{t("room.audience")}</Heading>
        </View>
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
      {/* At the foot, over the bar: the room above it keeps its place when it comes and when it is answered. */}
      {inside && !staged && space.viewer?.stageInvited && (
        <View
          testID="stage-invitation"
          accessibilityLiveRegion="polite"
          className="border-t-2 border-line bg-brand-soft"
        >
          <View className="w-full max-w-md gap-2 self-center px-4 py-3">
            <Heading level={3}>{`🎤 ${t("room.stageInvite")}`}</Heading>
            <View className="flex-row gap-2">
              <Button
                testID="stage-accept"
                size="sm"
                variant="lime"
                onPress={() => void answerInvite(true)}
              >
                {t("room.stageAccept")}
              </Button>
              <Button
                testID="stage-decline"
                size="sm"
                variant="ghost"
                onPress={() => void answerInvite(false)}
              >
                {t("room.stageDecline")}
              </Button>
            </View>
          </View>
        </View>
      )}
      {active ? (
        <VoiceBar
          active={active}
          onLeave={askLeave}
          instead={
            staged ? undefined : (
              <VoiceButton
                testID="space-hand"
                label={t(handRaised ? "room.handDown" : "room.handUp")}
                on={handRaised}
                off={handRaised}
                onPress={() => void setHand(!handRaised)}
                icon={(size, color) => <Hand size={size} color={color} />}
              />
            )
          }
        >
          <VoiceButton
            testID="space-react"
            label={t("room.reactions")}
            onPress={() => setSheet("emoji")}
            icon={(size, color) => <Smile size={size} color={color} />}
          />
          {menu.length > 0 && (
            <VoiceButton
              testID="space-menu"
              label={t("room.more")}
              onPress={() => setSheet("menu")}
              icon={(size, color) => <Ellipsis size={size} color={color} />}
            />
          )}
        </VoiceBar>
      ) : (
        <VoiceEntrance hint={audioOff ? t("audioOff") : t("room.joinHint")}>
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
            {menu.length > 0 && (
              <IconButton
                testID="space-menu"
                label={t("room.more")}
                onPress={() => setSheet("menu")}
                icon={<Ellipsis size={22} color={colors.ink} />}
              />
            )}
          </View>
        </VoiceEntrance>
      )}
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
    </View>
  );
}
