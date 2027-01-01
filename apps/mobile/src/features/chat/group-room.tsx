import { useMutation, useQueryClient } from "@tanstack/react-query";
import { chat, common } from "@tokuly/api";
import type { Slot } from "@tokuly/core/actions";
import { startedFrom } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { talkerOf } from "@tokuly/core/voice";
import { Bell, BellOff, Flag, MoreHorizontal } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { HeldBack, useHeld } from "#/components/held";
import { IconButton } from "#/components/icon-button";
import { Notice } from "#/components/notice";
import { NotRead, notRead, Row } from "#/components/page";
import { toast } from "#/components/toast";
import { ACTION_ICONS } from "#/features/engagement/action-icons";
import type { ActionRuns } from "#/features/engagement/action-tiles";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { useGroupCalls, useSpacesConfig, useTogether, useVoiceRoom } from "#/features/spaces/data";
import { enterHangout } from "#/features/spaces/session";
import { TogetherCard } from "#/features/spaces/together";
import { VoiceBar, VoiceEntrance } from "#/features/voice/bar";
import { useVoice, useVoices, voice } from "#/features/voice/session";
import { VoiceTile } from "#/features/voice/tile";
import { errorMessage } from "#/lib/errors";
import { useJoinAsked } from "#/lib/join-asked";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";

/**
 * The rooms of a group, as on the web: its voice room (たまり場) with who is inside right now, and what
 * is started from it with everyone (`starts`: a watch party, a study room), with those that run now. The way
 * into the voice room is `GroupRoomFoot`.
 */
export function GroupRooms({
  conversation,
  starts,
  runs,
}: {
  conversation: chat.Conversation;
  starts: Slot[];
  runs: ActionRuns;
}) {
  const { t } = useTranslation("spaces");
  const { t: tr } = useTranslation();
  const { colors } = useTheme();
  const myId = useMe()?.user?.id;
  const room = useVoiceRoom(conversation.id);
  // With people inside its card is as much taller as there are.
  useHeld(room);
  const together = useTogether();
  useHeld(together);
  const voices = useVoices("hangout", conversation.id);
  const inside = room.data?.inside.flatMap(({ user }) => user ?? []) ?? [];
  const open = inside.length > 0;
  const ink = { color: open ? INK_ON_BRIGHT : colors.ink };
  return (
    <View className="gap-2" testID="group-rooms">
      <View className="flex-row items-center">
        <View className="grow">
          <Heading level={4}>{t("hangout.rooms")}</Heading>
        </View>
        <RoomMenu conversation={conversation} muted={room.data?.muted ?? false} />
      </View>
      <Outside conversation={conversation} />
      {notRead(room) ? (
        <NotRead compact query={room} namespace="spaces" />
      ) : (
        room.data && (
          <Card tone={open ? "lime" : "surface"} className="gap-3 p-4" testID="hangout-room">
            <View>
              <Text className="text-sm font-black opacity-70" style={ink}>
                {t("together.kinds.hangout")} · {t(open ? "hangout.open" : "hangout.closed")}
              </Text>
              <Text testID="hangout-inside-count" className="text-lg font-black" style={ink}>
                {open ? t("hangouts.inside", { count: inside.length }) : t("hangout.nobody")}
              </Text>
            </View>
            {open && (
              <View testID="hangout-inside" className="-mx-1 flex-row flex-wrap">
                {inside.map((user) => (
                  <View key={user.id} className="w-1/3 p-1">
                    <VoiceTile
                      {...talkerOf(user, voices, myId)}
                      className="aspect-square border-2 border-ink"
                    />
                  </View>
                ))}
              </View>
            )}
            {room.data.closed && (
              <Text className="text-sm font-bold" style={ink}>
                {t("hangout.shut")}
              </Text>
            )}
          </Card>
        )
      )}
      <HeldBack className="gap-2">
        {notRead(together)
          ? !together.isLoading && <NotRead compact query={together} namespace="spaces" />
          : startedFrom(together.data ?? [], conversation.id).map((entry) => (
              <TogetherCard key={entry.place.id} entry={entry} />
            ))}
        {starts.map(({ id, label, icon }) => {
          const Icon = ACTION_ICONS[icon];
          const run = runs[id];
          return (
            <Row
              key={id}
              card
              testID={`group-starts-${id}`}
              leading={<Icon size={20} color={colors.ink} />}
              title={tr(label)}
              onPress={typeof run === "function" ? run : undefined}
            />
          );
        })}
      </HeldBack>
    </View>
  );
}

function useEnter({ id, name, emoji }: chat.Conversation) {
  const queryClient = useQueryClient();
  const [entering, setEntering] = useState(false);
  return {
    entering,
    async go() {
      voice.acknowledgeExit();
      setEntering(true);
      await enterHangout(queryClient, { id, name, emoji });
      setEntering(false);
    },
  };
}

/** Why the person is outside although they did not leave, with the way back. */
function Outside({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("spaces");
  const { go } = useEnter(conversation);
  const exit = useVoice(({ exit }) =>
    exit?.kind === "hangout" && exit.id === conversation.id ? exit : null,
  );
  if (!exit) return null;
  return (
    <Notice
      tone="warn"
      alert
      testID="space-exit"
      title={t(`exit.${exit.reason}.title`)}
      action={
        exit.reason !== "closed" && (
          <Button testID="exit-again" size="sm" variant="secondary" onPress={() => void go()}>
            {t(exit.reason === "lost" ? "exit.reconnect" : "exit.enterAgain")}
          </Button>
        )
      }
    >
      {t(`exit.${exit.reason}.body`)}
    </Notice>
  );
}

/** What only the voice room has: whether it says that somebody is in, and reporting it. */
function RoomMenu({ conversation, muted }: { conversation: chat.Conversation; muted: boolean }) {
  const { t } = useTranslation(["spaces", "engagement"]);
  const { colors } = useTheme();
  const calls = useGroupCalls();
  const [open, setOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const mute = useMutation({
    mutationFn: (next: boolean) => asAccount(() => calls.mute(conversation.id, next)),
    onSuccess: (answer, next) => {
      if (answer) say(SPACES_ANSWERS, next ? "toast.noticesOff" : "toast.noticesOn");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "spaces" })),
  });
  const NoticesIcon = muted ? Bell : BellOff;
  return (
    <>
      <IconButton
        testID="hangout-menu"
        label={t("room.more")}
        icon={<MoreHorizontal size={20} color={colors["ink-soft"]} />}
        onPress={() => setOpen(true)}
      />
      <ActionSheet
        visible={open}
        title={t("hangout.rooms")}
        onClose={() => setOpen(false)}
        actions={[
          {
            key: "notices",
            label: t(muted ? "hangout.unmuteNotices" : "hangout.muteNotices"),
            icon: <NoticesIcon size={20} color={colors.ink} />,
            onPress: () => mute.mutate(!muted),
          },
          ...(conversation.viewer?.role === chat.MemberRole.OWNER
            ? []
            : [
                {
                  key: "report",
                  label: t("engagement:report.action"),
                  icon: <Flag size={20} color={colors.ink} />,
                  onPress: () => setReporting(true),
                },
              ]),
        ]}
      />
      <ReportSheet
        subject={reporting ? { type: common.SubjectType.SPACE, id: conversation.id } : null}
        label={conversation.name}
        onClose={() => setReporting(false)}
      />
    </>
  );
}

/** The foot of the group's page: the voice bar inside its room, and outside the way in. */
export function GroupRoomFoot({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("spaces");
  const { id } = conversation;
  const { data: room, isFetching } = useVoiceRoom(id);
  const audioOff = useSpacesConfig().data?.audioEnabled === false;
  const active = useVoice(({ active }) =>
    active?.kind === "hangout" && active.id === id ? active : null,
  );
  const { entering, go } = useEnter(conversation);
  const opens = Boolean(room && !room.closed) && !audioOff;
  useJoinAsked(
    id,
    active ? false : opens || (room && !isFetching ? false : undefined),
    () => void go(),
  );
  if (active) return <VoiceBar active={active} />;
  return (
    <VoiceEntrance hint={t(audioOff ? "audioOff" : "hangout.joinHint")}>
      <Button
        testID="hangout-join"
        size="lg"
        block
        loading={entering}
        disabled={!opens}
        onPress={() => void go()}
      >
        {t(room?.inside.length ? "hangout.join" : "hangout.joinFirst")}
      </Button>
    </VoiceEntrance>
  );
}
