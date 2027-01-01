import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { common, maxItems, school } from "@tokuly/api";
import { roomInviteSubject, roomLinks } from "@tokuly/core/invites";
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
import {
  DoorOpen,
  Flag,
  LogOut,
  MoreHorizontal,
  Pause,
  Play,
  RotateCcw,
  Send,
  Settings2,
  SkipForward,
  UserMinus,
  UserPlus,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { UserRow, useNameOf } from "#/components/identity";
import { Block } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { ShareToChat } from "#/features/chat";
import { ReportDialog } from "#/features/engagement";
import { InviteSheet } from "#/features/invites";
import { roomInviteClient } from "#/features/invites/client";
import { cn } from "#/lib/cn";
import { useJoinAsked } from "#/lib/join-asked";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { roomClient, toastError } from "./api";
import { SchoolPage, SubjectPill } from "./parts";
import { RoomDialog } from "./room-form";
import { setActiveSession, useActiveSession } from "./session-store";
import { SubjectSelect } from "./subject-select";
import { studiedSecondsAt, syncClock, timerAt } from "./timer";
import { TimerFace } from "./timer-card";

/** Friends that can be invited in one go. */
const MAX_INVITES = maxItems(school.InviteToStudyRoomRequestSchema, "userIds");

/** A reaction floating up: translated where it is shown, so the live effect does not need `t`. */
interface Burst {
  id: number;
  emoji: string;
  from: string;
  key: string;
}

let burstId = 0;

/**
 * A study room: the shared timer everyone follows, who is here and what
 * they study, the fixed reactions. The host runs the timer, invites and
 * removes people and closes the room; everyone else joins, says what they
 * study, cheers, and leaves.
 */
export function RoomScreen({ roomId }: { roomId: string }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("school");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const me = useMe();
  const now = useNow(250);
  const mySession = useActiveSession((state) => state.session);
  const key = schoolKeys.room(roomId);
  const read = useQuery({
    // The clock follows the answer as it arrives; timer changes pushed meanwhile are newer and
    // are applied to it by the journal.
    ...schoolQueries.room(roomClient, roomId, syncClock),
    persister: journal,
  });
  const room = read.data;
  const [closed, setClosed] = useState(false);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [joinSubject, setJoinSubject] = useState("");
  const [dialog, setDialog] = useState<
    "settings" | "invite" | "close" | "report" | "share" | undefined
  >(undefined);

  // Live: the timer, presence and reactions of this room.
  useEffect(() => {
    const client = realtime();
    const topic = `study:${roomId}`;
    const reread = () => void queryClient.invalidateQueries({ queryKey: schoolKeys.room(roomId) });
    const { release } = client.subscribe(topic, {
      // In effect (first, or back after a gap): the room as read before may lack a timer change
      // pushed in between.
      onSubscribed: reread,
      // Removed, uninvited, unfriended or the room closed: reading it again shows where things stand.
      onRevoked: reread,
    });
    const off = client.onFrame((frame) => {
      if (frame.body.case !== "school" || frame.topic !== topic) return;
      const event = frame.body.value.event;
      if (event.case === "roomTimer") {
        syncClock(event.value);
        const timer = event.value;
        pushTo<school.StudyRoom>(queryClient, schoolKeys.room(roomId), (current) =>
          roomWithTimer(current, timer),
        );
      }
      if (event.case === "roomReaction") {
        const reaction = roomReaction(event.value.reaction);
        if (reaction) {
          const burst = {
            id: ++burstId,
            emoji: reaction.emoji,
            from: nameOf({ user: event.value.from }),
            key: reaction.key,
          };
          setBursts((current) => [...current.slice(-4), burst]);
          window.setTimeout(
            () => setBursts((current) => current.filter((item) => item.id !== burst.id)),
            3500,
          );
        }
        return;
      }
      if (event.case === "roomClosed") setClosed(true);
      // Presence and study times are the server's to say: ask for the room again.
      void queryClient.invalidateQueries({ queryKey: schoolKeys.room(roomId) });
    });
    client.start();
    return () => {
      off();
      release();
    };
  }, [roomId, queryClient]);

  const leaveToList = () => {
    refreshSchool(queryClient, "rooms", "study");
    void navigate({ to: "/school/rooms" });
  };
  const join = useMutation({
    mutationFn: () => roomClient().joinStudyRoom({ roomId, subjectId: joinSubject }),
    onSuccess: (response) => {
      setActiveSession(response.session, response.heartbeatIntervalSeconds);
      syncClock(response.room?.timer);
      queryClient.setQueryData(key, response.room);
      refreshSchool(queryClient, "study");
    },
    onError: toastError,
  });
  useJoinAsked(roomId, room && (!room.joined || (read.isFetching ? undefined : false)), () =>
    join.mutate(),
  );
  const leave = useMutation({
    mutationFn: () => roomClient().leaveStudyRoom({}),
    onSuccess: (response) => {
      setActiveSession(undefined);
      say(SCHOOL_ANSWERS, "rooms.leftToast", {
        time: studyTime(response.session ? studiedSeconds(response.session) : 0, i18n.language),
      });
      leaveToList();
    },
    onError: toastError,
  });
  const close = useMutation({
    mutationFn: () => roomClient().closeStudyRoom({ roomId }),
    // The server tells everybody who was inside, this device too, which says it in its own words below.
    onMutate: () => useActiveSession.setState({ closing: roomId }),
    onSuccess: () => {
      setActiveSession(undefined);
      say(SCHOOL_ANSWERS, "rooms.closedToast");
      leaveToList();
    },
    onError: (error) => {
      useActiveSession.setState({ closing: undefined });
      toastError(error);
    },
  });
  const control = useMutation({
    mutationFn: (action: school.TimerAction) =>
      roomClient().controlStudyRoomTimer({ roomId, action }),
    onSuccess: (response) => {
      const timer = response.timer;
      if (!timer) return;
      syncClock(timer);
      pushTo<school.StudyRoom>(queryClient, key, (current) => roomWithTimer(current, timer));
    },
    onError: toastError,
  });
  const react = useMutation({
    mutationFn: (input: { reaction: school.RoomReaction; toUserId?: string }) =>
      roomClient().sendStudyRoomReaction({
        reaction: input.reaction,
        toUserId: input.toUserId ?? "",
      }),
    onError: toastError,
  });
  const setSubject = useMutation({
    mutationFn: (subjectId: string) => roomClient().setStudyRoomSubject({ subjectId }),
    onSuccess: (response) => {
      setActiveSession(response.session);
      void queryClient.invalidateQueries({ queryKey: key });
    },
    onError: toastError,
  });
  const removeMember = useMutation({
    mutationFn: (userId: string) => roomClient().removeStudyRoomMember({ roomId, userId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: key });
    },
    onError: toastError,
  });
  /** What a tap on ⋯ offers about another member: a reaction to them alone, and, for the host, out of the room. */
  const menuOf = ({ user }: school.RoomMember): MenuAction[] => [
    ...ROOM_REACTIONS.map(({ key, emoji, reaction }) => ({
      id: key,
      label: `${emoji} ${t(`rooms.reactions.${key}`)}`,
      onSelect: () => react.mutate({ reaction, toUserId: user?.id }),
    })),
    ...(isHost && user
      ? [
          {
            label: t("common:people.remove"),
            icon: <UserMinus />,
            danger: true,
            onSelect: () => removeMember.mutate(user.id),
          },
        ]
      : []),
  ];

  const toList = <Button onClick={leaveToList}>{t("rooms.backToList")}</Button>;
  if (closed || room?.closedAt) {
    return (
      <SchoolPage back="/school/rooms" title={t("rooms.one")} wide>
        <EmptyState
          emoji="🚪"
          title={t("rooms.closedTitle")}
          body={t("rooms.closedBody")}
          action={toList}
        />
      </SchoolPage>
    );
  }
  if (!room || notRead(read)) {
    return (
      <SchoolPage back="/school/rooms" title={t("rooms.one")} wide>
        <NotRead
          query={read}
          namespace="school"
          gone={toList}
          loading={<Skeleton className="h-80" />}
        />
      </SchoolPage>
    );
  }

  const isHost = room.host?.id === me?.user?.id;
  const view = timerAt(room.timer, now);
  const controls = hostControls(view);
  const audience = audienceKey(room.audience);

  return (
    <SchoolPage
      back="/school/rooms"
      title={room.title}
      wide
      actions={
        <Menu
          title={room.title}
          trigger={
            <Button size="icon-sm" variant="ghost" aria-label={t("rooms.menu")}>
              <MoreHorizontal className="size-5" />
            </Button>
          }
          actions={[
            { label: t("rooms.shareToChat"), icon: <Send />, onSelect: () => setDialog("share") },
            ...(isHost
              ? [
                  {
                    label: t("rooms.invite"),
                    icon: <UserPlus />,
                    onSelect: () => setDialog("invite"),
                  },
                  {
                    label: t("rooms.settings"),
                    icon: <Settings2 />,
                    onSelect: () => setDialog("settings"),
                  },
                  {
                    label: t("rooms.close"),
                    icon: <XCircle />,
                    danger: true,
                    onSelect: () => setDialog("close"),
                  },
                ]
              : [
                  {
                    label: t("rooms.report"),
                    icon: <Flag />,
                    danger: true,
                    onSelect: () => setDialog("report"),
                  },
                ]),
          ]}
        />
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-start">
        <section
          aria-label={t("rooms.sharedTimer")}
          className="sticker relative flex flex-col gap-4 overflow-hidden rounded-card bg-surface p-5"
        >
          <p className="flex flex-wrap items-center justify-center gap-1.5">
            <Chip>{t(`audience:who.${audience}.label`)}</Chip>
            <Chip>{t("rooms.memberCount", { count: room.memberCount, cap: room.memberCap })}</Chip>
            {!room.hostPresent && <Chip>{t("rooms.hostAway")}</Chip>}
          </p>
          <TimerFace
            view={view}
            studiedSeconds={
              room.joined && mySession?.roomId === room.id
                ? studiedSecondsAt(mySession, now)
                : undefined
            }
          />
          <ul
            aria-live="polite"
            className="pointer-events-none absolute inset-x-0 top-3 flex flex-col items-center gap-1"
          >
            {bursts.map((burst) => (
              <li
                key={burst.id}
                className="sticker-sm animate-pop-in flex items-center gap-1.5 rounded-full bg-sun px-3 py-1 text-sm font-black text-[#17122b]"
              >
                <span className="text-lg">{burst.emoji}</span>
                {`${burst.from}: ${t(`rooms.reactions.${burst.key}`)}`}
              </li>
            ))}
          </ul>

          {isHost && room.joined && (
            <div className="flex items-center justify-center gap-1">
              <Button
                className="px-3"
                variant={controls.pause ? "secondary" : "lime"}
                icon={controls.pause ? <Pause className="size-4" /> : <Play className="size-4" />}
                labels={[t("rooms.timer.start"), t("timer.pause"), t("timer.resume")]}
                loading={control.isPending}
                onClick={() =>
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
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t("timer.skip")}
                  disabled={!controls.skip}
                  sending={control.isPending}
                  onClick={() => control.mutate(school.TimerAction.SKIP)}
                >
                  <SkipForward className="size-5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("rooms.timer.reset")}
                disabled={!controls.reset}
                sending={control.isPending}
                onClick={() => control.mutate(school.TimerAction.RESET)}
              >
                <RotateCcw className="size-5" />
              </Button>
            </div>
          )}
          {!isHost && room.joined && (
            // Its line stays when the host starts: nothing under it moves while somebody presses there.
            <p
              className={cn(
                "text-center text-sm text-ink-soft",
                view.state !== school.TimerState.IDLE && "invisible",
              )}
            >
              {t("rooms.waitingForHost", { name: nameOf({ user: room.host }) })}
            </p>
          )}

          {room.joined ? (
            <>
              <div className="flex justify-center gap-1.5">
                {ROOM_REACTIONS.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    aria-label={t(`rooms.reactions.${item.key}`)}
                    title={t(`rooms.reactions.${item.key}`)}
                    onClick={() => react.mutate({ reaction: item.reaction })}
                    className="pressable sticker-sm grid size-11 place-items-center rounded-full bg-surface text-xl"
                  >
                    {item.emoji}
                  </button>
                ))}
              </div>
              <SubjectSelect
                label={t("rooms.mySubject")}
                value={mySession?.subject?.id ?? ""}
                onChange={(subjectId) => setSubject.mutate(subjectId)}
                disabled={setSubject.isPending}
              />
              <Button
                variant="secondary"
                icon={<LogOut className="size-4" />}
                loading={leave.isPending}
                onClick={() => leave.mutate()}
              >
                {t("common:people.leave")}
              </Button>
            </>
          ) : (
            <>
              <SubjectSelect
                label={t("rooms.mySubject")}
                value={joinSubject}
                onChange={setJoinSubject}
              />
              <Button
                size="lg"
                icon={<DoorOpen className="size-5" />}
                loading={join.isPending}
                disabled={room.memberCount >= room.memberCap}
                onClick={() => join.mutate()}
              >
                {room.memberCount >= room.memberCap ? t("rooms.full") : t("rooms.join")}
              </Button>
              {mySession && (
                <p className="text-center text-xs text-ink-faint">{t("rooms.joinEndsSession")}</p>
              )}
            </>
          )}
        </section>

        <Block title={t("rooms.members", { count: room.memberCount })}>
          {room.members.length === 0 ? (
            <p className="rounded-card bg-surface-2 px-4 py-5 text-center text-sm font-bold text-ink-soft">
              {t("rooms.nobodyHere")}
            </p>
          ) : (
            <ul
              className="grid grid-cols-1 gap-2 sm:grid-cols-2"
              aria-label={t("rooms.members", { count: room.memberCount })}
            >
              {room.members.map((item) => {
                const self = item.user?.id === me?.user?.id;
                return (
                  <li key={item.user?.id}>
                    <UserRow
                      user={item.user}
                      outlined
                      you={self}
                      personRole={item.host ? "host" : undefined}
                      hideHandle
                      detail={studyTime(studiedSeconds(item, view), i18n.language)}
                      note={
                        item.subject && (
                          <span className="flex">
                            <SubjectPill
                              subject={item.subject}
                              className="h-5 border px-1.5 text-[11px]"
                            />
                          </span>
                        )
                      }
                      menu={room.joined && !self ? menuOf(item) : []}
                      className={cn(
                        "min-h-16 rounded-2xl bg-surface-2 px-3 py-2",
                        self && "sticker-sm bg-surface",
                      )}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </Block>
      </div>

      {dialog === "settings" && <RoomDialog room={room} onClose={() => setDialog(undefined)} />}
      <InviteDialog
        room={room}
        open={dialog === "invite"}
        onOpenChange={(open) => !open && setDialog(undefined)}
      />
      <ConfirmDialog
        open={dialog === "close"}
        onOpenChange={(open) => !open && setDialog(undefined)}
        title={t("rooms.closeTitle")}
        description={t("rooms.closeBody")}
        confirmLabel={t("rooms.close")}
        danger
        send={() => close.mutateAsync()}
      />
      <ReportDialog
        subject={{ type: common.SubjectType.STUDY_ROOM, id: room.id }}
        label={room.title}
        open={dialog === "report"}
        onOpenChange={(open) => !open && setDialog(undefined)}
      />
      <ShareToChat
        open={dialog === "share"}
        onOpenChange={(open) => !open && setDialog(undefined)}
        share={{ url: `${window.location.origin}/school/rooms/${room.id}` }}
        title={room.title}
      />
    </SchoolPage>
  );
}

/** Host: inviting to the room (`#/features/invites`), and taking invitations back. */
function InviteDialog({
  room,
  open,
  onOpenChange,
}: {
  room: school.StudyRoom;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("school");
  const queryClient = useQueryClient();
  const done = () => queryClient.invalidateQueries({ queryKey: schoolKeys.room(room.id) });
  const uninvite = useMutation({
    mutationFn: (userId: string) => roomClient().uninviteFromStudyRoom({ roomId: room.id, userId }),
    onSuccess: done,
    onError: toastError,
  });
  return (
    <InviteSheet
      open={open}
      onOpenChange={onOpenChange}
      room={{
        name: room.title,
        namespace: "school",
        links: roomLinks(roomInviteClient, "studyRoom", room.id),
        subjectOf: roomInviteSubject,
        friends: {
          lead: t("rooms.inviteLead"),
          taken: [...room.invitees, ...room.members.flatMap(({ user }) => user ?? [])].map(
            ({ id }) => id,
          ),
          limit: MAX_INVITES,
          invite: async (userIds) => {
            await roomClient().inviteToStudyRoom({ roomId: room.id, userIds });
            void done();
            return userIds.length;
          },
        },
        invited: { people: room.invitees, takeBack: (userId) => uninvite.mutate(userId) },
      }}
    />
  );
}
