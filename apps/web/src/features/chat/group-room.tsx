import { useMutation, useQueryClient } from "@tanstack/react-query";
import { chat, common } from "@tokuly/api";
import type { Slot } from "@tokuly/core/actions";
import { startedFrom } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { talkerOf } from "@tokuly/core/voice";
import { Bell, BellOff, DoorOpen } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { Held } from "#/components/ui/held";
import { Menu } from "#/components/ui/menu";
import { MoreButton } from "#/components/ui/more-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { ActionIcon, type ActionRuns, useSubjectMenu } from "#/features/engagement";
import { useSpacesConfig, useTogether } from "#/features/spaces/api";
import { useGroupCalls, useVoiceRoom } from "#/features/spaces/hangout/data";
import { enterHangout } from "#/features/spaces/session";
import { TogetherCard } from "#/features/spaces/together";
import { useVoice, useVoices, voice } from "#/features/voice";
import { VoiceBar, VoiceEntrance } from "#/features/voice/bar";
import { VoiceTile } from "#/features/voice/tile";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { namespacesOf } from "#/lib/i18n";
import { useJoinAsked } from "#/lib/join-asked";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useShowsVenue } from "#/stores/shell";
import { useConversationContext } from "./conversation-context";

/** The voice session, when it is in the room of this group. */
const useInRoom = (groupId: string) =>
  useVoice(({ active }) => (active?.kind === "hangout" && active.id === groupId ? active : null));

/**
 * The rooms of the open group: its voice room (たまり場) with who is inside right now, and what is
 * started from it with everyone (`starts`: a watch party, a study room), with those that run now. The
 * way into the voice room is `GroupRoomFoot`.
 */
export function GroupRooms({ starts, runs }: { starts: Slot[]; runs: ActionRuns }) {
  const { t } = useTranslation(["spaces", ...namespacesOf(starts.map(({ label }) => label))]);
  const { conversation, me } = useConversationContext();
  const room = useVoiceRoom(conversation.id);
  const together = useTogether();
  const voices = useVoices("hangout", conversation.id);
  const inside = room.data?.inside.flatMap(({ user }) => user ?? []) ?? [];
  const open = inside.length > 0;
  return (
    <section className="flex flex-col gap-2" data-testid="group-rooms">
      <div className="flex min-h-11 items-center">
        <Heading level={4} className="flex-1">
          {t("hangout.rooms")}
        </Heading>
        <RoomMenu />
      </div>
      <Outside />
      {notRead(room) ? (
        <NotRead
          compact
          query={room}
          namespace="spaces"
          // With people inside it is as much taller as there are.
          loading={
            <Held>
              <Skeleton className="h-[5.75rem]" />
            </Held>
          }
        />
      ) : (
        room.data && (
          <Card
            className={cn("flex flex-col gap-3", open && "bg-lime text-[#17122b]")}
            data-testid="hangout-room"
            data-open={open || undefined}
          >
            <div>
              <p className="text-sm font-black opacity-70">
                {t("together.kinds.hangout")} · {t(open ? "hangout.open" : "hangout.closed")}
              </p>
              <p className="text-lg font-black" data-testid="hangout-inside-count">
                {open ? t("hangouts.inside", { count: inside.length }) : t("hangout.nobody")}
              </p>
            </div>
            {open && (
              <ul className="grid grid-cols-3 gap-2" data-testid="hangout-inside">
                {inside.map((user) => (
                  <li key={user.id}>
                    <VoiceTile
                      {...talkerOf(user, voices, me.id)}
                      face="md"
                      className="aspect-square ring-2 ring-ink"
                    />
                  </li>
                ))}
              </ul>
            )}
            {room.data.closed && <p className="text-sm font-bold">{t("hangout.shut")}</p>}
          </Card>
        )
      )}
      {notRead(together) ? (
        <NotRead compact query={together} namespace="spaces" loading={<Held />} />
      ) : (
        startedFrom(together.data ?? [], conversation.id).map((entry) => (
          <TogetherCard key={entry.place.id} entry={entry} />
        ))
      )}
      {starts.map(({ id, label, icon }) => {
        const run = runs[id];
        return (
          <Row
            key={id}
            card
            leads
            leading={<ActionIcon name={icon} className="size-5" />}
            title={t(label)}
            onClick={typeof run === "function" ? run : undefined}
            data-testid={`group-starts-${id}`}
          />
        );
      })}
    </section>
  );
}

/** Why the person is outside although they did not leave, with the way back. */
function Outside() {
  const { t } = useTranslation("spaces");
  const { conversation } = useConversationContext();
  const enter = useEnter();
  const exit = useVoice(({ exit }) =>
    exit?.kind === "hangout" && exit.id === conversation.id ? exit : null,
  );
  if (!exit) return null;
  return (
    <Notice
      tone="warn"
      role="alert"
      title={t(`exit.${exit.reason}.title`)}
      data-testid="exit-notice"
      action={
        exit.reason !== "closed" && (
          <Button size="sm" variant="secondary" onClick={() => void enter.go()}>
            {t(exit.reason === "lost" ? "exit.reconnect" : "exit.enterAgain")}
          </Button>
        )
      }
    >
      {t(`exit.${exit.reason}.body`)}
    </Notice>
  );
}

function useEnter() {
  const queryClient = useQueryClient();
  const { conversation } = useConversationContext();
  const [entering, setEntering] = useState(false);
  return {
    entering,
    async go() {
      voice.acknowledgeExit();
      setEntering(true);
      await enterHangout(queryClient, conversation);
      setEntering(false);
    },
  };
}

/** What only the voice room has: whether it says that somebody is in, and reporting it. */
function RoomMenu() {
  const { t } = useTranslation("spaces");
  const { conversation } = useConversationContext();
  const calls = useGroupCalls();
  const muted = useVoiceRoom(conversation.id).data?.muted;
  const mute = useMutation({
    mutationFn: (next: boolean) => calls.mute(conversation.id, next),
    onSuccess: (_answer, next) =>
      say(SPACES_ANSWERS, next ? "toast.noticesOff" : "toast.noticesOn"),
    onError: (error) => toast.error(errorMessage(error, { namespace: "spaces" })),
  });
  const more = useSubjectMenu(
    { type: common.SubjectType.SPACE, id: conversation.id },
    {
      label: conversation.name,
      share: false,
      report: conversation.viewer?.role !== chat.MemberRole.OWNER,
    },
  );
  return (
    <>
      <Menu
        title={t("hangout.rooms")}
        trigger={<MoreButton aria-label={t("room.more")} />}
        actions={[
          {
            label: t(muted ? "hangout.unmuteNotices" : "hangout.muteNotices"),
            icon: muted ? <Bell /> : <BellOff />,
            onSelect: () => mute.mutate(!muted),
          },
          ...more.actions,
        ]}
      />
      {more.dialogs}
    </>
  );
}

/** The foot of the group's page: the voice bar inside its room, and outside the way in. */
export function GroupRoomFoot() {
  const { t } = useTranslation("spaces");
  const { conversation } = useConversationContext();
  const { id } = conversation;
  // Unread is quiet: the way in stands there without who is inside, and going in says what went wrong.
  const { data: room, isLoading, isFetching } = useVoiceRoom(id);
  const audioOff = useSpacesConfig().data?.audioEnabled === false;
  const active = useInRoom(id);
  const { entering, go } = useEnter();
  const opens = Boolean(room && !room.closed) && !audioOff;
  useShowsVenue(id);
  useJoinAsked(
    id,
    active ? false : opens || (room && !isFetching ? false : undefined),
    () => void go(),
  );
  if (active) return <VoiceBar active={active} />;
  return (
    <VoiceEntrance
      // What it says depends on who is inside: no word before that is known, the icon neither.
      icon={isLoading ? undefined : <DoorOpen className="size-5" />}
      loading={entering || isLoading}
      disabled={!opens}
      hint={t(audioOff ? "audioOff" : "hangout.joinHint")}
      onClick={() => void go()}
      data-testid="join-hangout"
    >
      {t(room?.inside.length ? "hangout.join" : "hangout.joinFirst")}
    </VoiceEntrance>
  );
}
