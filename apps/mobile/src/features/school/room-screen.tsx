import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { common, school } from "@tokuly/api";
import { journal, pushTo } from "@tokuly/core/query";
import {
  audienceKey,
  hostControls,
  ROOM_REACTIONS,
  refreshSchool,
  roomReaction,
  roomWithTimer,
  schoolKeys,
  schoolQueries,
  studiedSeconds,
  studyTime,
} from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import { router, Stack, useLocalSearchParams } from "expo-router";
import {
  CircleX,
  DoorOpen,
  Flag,
  LogOut,
  MoreHorizontal,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Share2,
  SkipForward,
  UserMinus,
  UserPlus,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Block } from "#/components/block";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { UserRow, useNameOf } from "#/components/identity";
import { EmptyState, NotRead, notRead, Page, RowBlock } from "#/components/page";
import { toast } from "#/components/toast";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useShareSheet } from "#/features/engagement/share-sheet";
import { useMe } from "#/features/session/store";
import { useNow } from "#/lib/clock";
import { errorMessage } from "#/lib/errors";
import { useJoinAsked } from "#/lib/join-asked";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { studiedSecondsAt, syncClock, timerAt } from "./clock";
import { asAccount, NS, roomClient } from "./data";
import { SubjectPill } from "./parts";
import { InvitesSheet, RoomSettingsSheet } from "./room-sheets";
import { takeSession, useStudyTimer } from "./session";
import { SubjectChoice } from "./subject-choice";
import { TimerFace } from "./timer-card";

const fail = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

/** A reaction floating over the timer for a few seconds. */
interface Burst {
  id: number;
  emoji: string;
  from: string;
  key: string;
}

let burstId = 0;

/**
 * `/school/room?roomId=`: a study room. The shared timer everyone follows,
 * who is here and what they study, the fixed reactions. The host runs the
 * timer, invites and removes people, changes and closes the room; everyone
 * else joins, says what they study, cheers, and leaves.
 */
export function RoomScreen() {
  const { roomId = "" } = useLocalSearchParams<{ roomId: string }>();
  // A link from one room to another keeps the screen: what one room was is not the next one's.
  return <RoomById key={roomId} roomId={roomId} />;
}

function RoomById({ roomId }: { roomId: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const query = useQuery({
    // Timer changes pushed while the room is read are newer: the journal applies them to the answer.
    ...schoolQueries.room(roomClient, roomId, syncClock),
    persister: journal,
  });
  const room = query.data;
  const [closed, setClosed] = useState(false);
  const [bursts, setBursts] = useState<Burst[]>([]);

  // Live: the room's timer, who comes and goes, the reactions.
  useEffect(() => {
    if (!roomId) return;
    const client = realtime();
    const topic = `study:${roomId}`;
    const key = schoolKeys.room(roomId);
    const reread = () => void queryClient.invalidateQueries({ queryKey: key });
    // In effect (first, or back after a gap), or revoked (removed, uninvited, the room closed):
    // the room as read before may be out of date.
    const { release } = client.subscribe(topic, { onSubscribed: reread, onRevoked: reread });
    const timers: ReturnType<typeof setTimeout>[] = [];
    const off = client.onFrame((frame) => {
      if (frame.body.case !== "school" || frame.topic !== topic) return;
      const event = frame.body.value.event;
      switch (event.case) {
        case "roomTimer": {
          const timer = event.value;
          syncClock(timer);
          pushTo<school.StudyRoom>(queryClient, key, (current) => roomWithTimer(current, timer));
          return;
        }
        case "roomReaction": {
          const reaction = roomReaction(event.value.reaction);
          if (!reaction) return;
          const burst = {
            id: ++burstId,
            emoji: reaction.emoji,
            from: nameOf({ user: event.value.from }),
            key: reaction.key,
          };
          setBursts((current) => [...current.slice(-3), burst]);
          timers.push(
            setTimeout(
              () => setBursts((current) => current.filter((item) => item.id !== burst.id)),
              3500,
            ),
          );
          return;
        }
        case "roomClosed":
          // Who closes it goes back to the list, and is told there.
          if (useStudyTimer.getState().closing !== roomId) setClosed(true);
          return;
        default:
          // Presence and study times are the server's to say.
          reread();
      }
    });
    client.start();
    return () => {
      off();
      release();
      for (const timer of timers) clearTimeout(timer);
    };
  }, [roomId, queryClient]);

  const toList = (
    <Button onPress={() => router.replace("/school/rooms")}>{t("rooms.backToList")}</Button>
  );
  if (closed || room?.closedAt)
    return (
      <Page>
        <Stack.Screen options={{ title: t("rooms.one"), headerRight: undefined }} />
        <EmptyState
          emoji="🚪"
          title={t("rooms.closedTitle")}
          body={t("rooms.closedBody")}
          action={toList}
        />
      </Page>
    );
  if (!room || notRead(query))
    return (
      <Page>
        <Stack.Screen options={{ title: t("rooms.one"), headerRight: undefined }} />
        <NotRead query={query} namespace={NS} gone={toList} />
      </Page>
    );
  return <Room room={room} reading={query.isFetching} bursts={bursts} />;
}

function Room({
  room,
  reading,
  bursts,
}: {
  room: school.StudyRoom;
  /** It is asked for again: what it says now may be old. */
  reading: boolean;
  bursts: Burst[];
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const me = useMe();
  const now = useNow(250);
  const mySession = useStudyTimer((state) => state.session);
  const [joinSubject, setJoinSubject] = useState("");
  const [sheet, setSheet] = useState<"menu" | "settings" | "invite" | "report">();
  const key = schoolKeys.room(room.id);
  const isHost = room.host?.id === me?.user?.id;
  const view = timerAt(room.timer, now);
  const controls = hostControls(view);
  const waiting = view.state === school.TimerState.IDLE;
  const full = room.memberCount >= room.memberCap;

  const toList = () => {
    refreshSchool(queryClient, "rooms", "study");
    router.replace("/school/rooms");
  };
  const join = useMutation({
    mutationFn: () =>
      asAccount(() => roomClient().joinStudyRoom({ roomId: room.id, subjectId: joinSubject })),
    onSuccess: (response) => {
      if (!response) return;
      takeSession(response.session, { heartbeatSeconds: response.heartbeatIntervalSeconds });
      syncClock(response.room?.timer);
      queryClient.setQueryData(key, response.room);
      refreshSchool(queryClient, "study");
    },
    onError: fail,
  });
  useJoinAsked(room.id, !room.joined || (reading ? undefined : false), () => join.mutate());
  const leave = useMutation({
    mutationFn: () => asAccount(() => roomClient().leaveStudyRoom({})),
    onSuccess: (response) => {
      if (!response) return;
      takeSession(response.session);
      say(SCHOOL_ANSWERS, "rooms.leftToast", {
        time: studyTime(response.session ? studiedSeconds(response.session) : 0, i18n.language),
      });
      toList();
    },
    onError: fail,
  });
  const close = useMutation({
    mutationFn: () => asAccount(() => roomClient().closeStudyRoom({ roomId: room.id })),
    // The server tells everybody who was inside, this phone too, which says it in its own words below.
    onMutate: () => useStudyTimer.setState({ closing: room.id }),
    onSuccess: (response) => {
      if (!response) return;
      say(SCHOOL_ANSWERS, "rooms.closedToast");
      toList();
    },
    onError: (error) => {
      useStudyTimer.setState({ closing: undefined });
      fail(error);
    },
  });
  const control = useMutation({
    mutationFn: (action: school.TimerAction) =>
      asAccount(() => roomClient().controlStudyRoomTimer({ roomId: room.id, action })),
    onSuccess: (response) => {
      const timer = response?.timer;
      if (!timer) return;
      syncClock(timer);
      pushTo<school.StudyRoom>(queryClient, key, (current) => roomWithTimer(current, timer));
    },
    onError: fail,
  });
  const react = useMutation({
    mutationFn: (input: { reaction: school.RoomReaction; toUserId?: string }) =>
      asAccount(() =>
        roomClient().sendStudyRoomReaction({
          reaction: input.reaction,
          toUserId: input.toUserId ?? "",
        }),
      ),
    onError: fail,
  });
  const setSubject = useMutation({
    mutationFn: (subjectId: string) =>
      asAccount(() => roomClient().setStudyRoomSubject({ subjectId })),
    onSuccess: (response) => {
      if (!response) return;
      takeSession(response.session);
      void queryClient.invalidateQueries({ queryKey: key });
    },
    onError: fail,
  });
  const removeMember = useMutation({
    mutationFn: (userId: string) =>
      asAccount(() => roomClient().removeStudyRoomMember({ roomId: room.id, userId })),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: key }),
    onError: fail,
  });
  /** What a member's menu offers: a reaction to them alone, and, for the host, out of the room. */
  const menuOf = ({ user }: school.RoomMember): SheetAction[] => [
    ...ROOM_REACTIONS.map(({ key, emoji, reaction }) => ({
      key,
      label: `${emoji} ${t(`rooms.reactions.${key}`)}`,
      onPress: () => react.mutate({ reaction, toUserId: user?.id }),
    })),
    ...(isHost && user
      ? [
          {
            key: "remove",
            label: t("common:people.remove"),
            icon: <UserMinus size={20} color={colors["word-danger"]} />,
            destructive: true,
            onPress: () => removeMember.mutate(user.id),
          },
        ]
      : []),
  ];
  const share = useShareSheet(
    { type: common.SubjectType.STUDY_ROOM, id: room.id },
    { title: room.title },
  );
  const confirmClose = () =>
    void confirm({
      title: t("rooms.closeTitle"),
      description: t("rooms.closeBody"),
      confirmLabel: t("rooms.close"),
      danger: true,
      send: () => close.mutateAsync(),
    });

  const menu: SheetAction[] = [
    {
      key: "share",
      label: t("engagement:share.label"),
      icon: <Share2 size={20} color={colors.ink} />,
      onPress: share.open,
    },
    ...(isHost
      ? [
          {
            key: "invite",
            label: t("rooms.invite"),
            icon: <UserPlus size={20} color={colors.ink} />,
            onPress: () => setSheet("invite"),
          },
          {
            key: "settings",
            label: t("rooms.settings"),
            icon: <Settings2 size={20} color={colors.ink} />,
            onPress: () => setSheet("settings"),
          },
          {
            key: "close",
            label: t("rooms.close"),
            icon: <CircleX size={20} color={colors["word-danger"]} />,
            destructive: true,
            onPress: confirmClose,
          },
        ]
      : [
          {
            key: "report",
            label: t("rooms.report"),
            icon: <Flag size={20} color={colors["word-danger"]} />,
            destructive: true,
            onPress: () => setSheet("report"),
          },
        ]),
  ];

  return (
    <Page testID="room">
      <Stack.Screen
        options={{
          title: room.title,
          headerRight: () => (
            <IconButton
              testID="room-menu"
              label={t("rooms.menu")}
              icon={<MoreHorizontal size={22} color={colors.ink} />}
              onPress={() => setSheet("menu")}
            />
          ),
        }}
      />
      <View
        accessibilityLabel={t("rooms.sharedTimer")}
        className="gap-4 rounded-card bg-surface p-5"
        style={sticker(colors)}
      >
        <View className="flex-row flex-wrap justify-center gap-1.5">
          <Chip>{t(`audience:who.${audienceKey(room.audience)}.label`)}</Chip>
          <Chip>{t("rooms.memberCount", { count: room.memberCount, cap: room.memberCap })}</Chip>
          {!room.hostPresent && <Chip>{t("rooms.hostAway")}</Chip>}
        </View>
        <TimerFace
          view={view}
          studiedSeconds={
            room.joined && mySession?.roomId === room.id
              ? studiedSecondsAt(mySession, now)
              : undefined
          }
        />
        <View
          accessibilityLiveRegion="polite"
          pointerEvents="none"
          className="absolute inset-x-0 top-3 items-center gap-1"
        >
          {bursts.map((burst) => (
            <Text
              key={burst.id}
              className="overflow-hidden rounded-full bg-sun px-3 py-1 text-sm font-black"
              style={{ color: INK_ON_BRIGHT }}
            >
              {`${burst.emoji} ${burst.from}: ${t(`rooms.reactions.${burst.key}`)}`}
            </Text>
          ))}
        </View>

        {isHost && room.joined && (
          <View className="flex-row flex-wrap items-center justify-center gap-2">
            <Button
              testID={controls.start ? "room-start" : controls.pause ? "room-pause" : "room-resume"}
              variant={controls.pause ? "secondary" : "lime"}
              icon={
                controls.pause ? (
                  <Pause size={16} color={colors.ink} />
                ) : (
                  <Play size={16} color={INK_ON_BRIGHT} />
                )
              }
              labels={[t("rooms.timer.start"), t("timer.pause"), t("timer.resume")]}
              loading={control.isPending}
              onPress={() =>
                control.mutate(
                  controls.start
                    ? school.TimerAction.START
                    : controls.pause
                      ? school.TimerAction.PAUSE
                      : school.TimerAction.RESUME,
                )
              }
            >
              {controls.start
                ? t("rooms.timer.start")
                : controls.pause
                  ? t("timer.pause")
                  : t("timer.resume")}
            </Button>
            {/* Off while there is nothing to skip or to begin again: the row stands as it will be. */}
            {view.mode === school.StudyMode.POMODORO && (
              <IconButton
                testID="room-skip"
                label={t("timer.skip")}
                icon={<SkipForward size={20} color={colors.ink} />}
                disabled={control.isPending || !controls.skip}
                onPress={() => control.mutate(school.TimerAction.SKIP)}
              />
            )}
            <IconButton
              testID="room-reset"
              label={t("rooms.timer.reset")}
              icon={<RotateCcw size={20} color={colors.ink} />}
              disabled={control.isPending || !controls.reset}
              onPress={() => control.mutate(school.TimerAction.RESET)}
            />
          </View>
        )}
        {!isHost && room.joined && (
          // Its line stays when the host starts: nothing under it moves while somebody presses there.
          <Text
            testID="room-waiting"
            accessibilityElementsHidden={!waiting}
            importantForAccessibility={waiting ? "auto" : "no"}
            className={`text-center text-sm text-ink-soft ${waiting ? "" : "opacity-0"}`}
          >
            {t("rooms.waitingForHost", { name: nameOf({ user: room.host }) })}
          </Text>
        )}

        {room.joined ? (
          <>
            <View
              accessibilityLabel={t("rooms.reactionsLabel")}
              className="flex-row justify-center gap-1.5"
            >
              {ROOM_REACTIONS.map((item) => (
                <Pressable
                  key={item.key}
                  testID={`room-react-${item.key}`}
                  accessibilityRole="button"
                  accessibilityLabel={t(`rooms.reactions.${item.key}`)}
                  onPress={() => react.mutate({ reaction: item.reaction })}
                  className="size-11 items-center justify-center rounded-full border-2 border-ink bg-surface active:bg-surface-2"
                >
                  <Text className="text-xl">{item.emoji}</Text>
                </Pressable>
              ))}
            </View>
            <SubjectChoice
              testID="room-my-subject"
              label={t("rooms.mySubject")}
              value={mySession?.subject?.id ?? ""}
              onChange={(subjectId) => setSubject.mutate(subjectId)}
            />
            <Button
              testID="room-leave"
              variant="secondary"
              icon={<LogOut size={16} color={colors.ink} />}
              loading={leave.isPending}
              onPress={() => leave.mutate()}
            >
              {t("common:people.leave")}
            </Button>
          </>
        ) : (
          <>
            <SubjectChoice
              testID="room-join-subject"
              label={t("rooms.mySubject")}
              value={joinSubject}
              onChange={setJoinSubject}
            />
            <Button
              testID="room-join"
              size="lg"
              icon={<DoorOpen size={20} color={colors["on-brand"]} />}
              loading={join.isPending}
              disabled={full}
              onPress={() => join.mutate()}
            >
              {full ? t("rooms.full") : t("rooms.join")}
            </Button>
            {mySession && (
              <Text className="text-center text-xs text-ink-faint">
                {t("rooms.joinEndsSession")}
              </Text>
            )}
          </>
        )}
      </View>

      <Block title={t("rooms.members", { count: room.memberCount })}>
        {room.members.length === 0 ? (
          <Text className="rounded-card bg-surface-2 px-4 py-5 text-center text-sm font-bold text-ink-soft">
            {t("rooms.nobodyHere")}
          </Text>
        ) : (
          <View testID="room-members" className="gap-2">
            {room.members.map((item) => {
              const self = item.user?.id === me?.user?.id;
              return (
                <RowBlock card key={item.user?.id} className={self ? "border-2 border-ink" : ""}>
                  <UserRow
                    testID={`room-member-${item.user?.handle}`}
                    user={item.user}
                    outlined
                    you={self}
                    personRole={item.host ? "host" : undefined}
                    hideHandle
                    detail={studyTime(studiedSeconds(item, view), i18n.language)}
                    note={
                      item.subject && (
                        <View className="flex-row">
                          <SubjectPill subject={item.subject} />
                        </View>
                      )
                    }
                    menu={room.joined && !self ? menuOf(item) : []}
                  />
                </RowBlock>
              );
            })}
          </View>
        )}
      </Block>

      <ActionSheet
        visible={sheet === "menu"}
        title={room.title}
        actions={menu}
        onClose={() => setSheet(undefined)}
      />
      <ReportSheet
        subject={sheet === "report" ? { type: common.SubjectType.STUDY_ROOM, id: room.id } : null}
        label={room.title}
        onClose={() => setSheet(undefined)}
      />
      {share.sheet}
      <RoomSettingsSheet
        room={room}
        visible={sheet === "settings"}
        onClose={() => setSheet(undefined)}
      />
      <InvitesSheet room={room} visible={sheet === "invite"} onClose={() => setSheet(undefined)} />
    </Page>
  );
}
