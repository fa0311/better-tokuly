import { useQueryClient } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import type { Voices } from "@tokuly/core/spaces";
import { answerSpace, isModerator, onStage, spacesKeys } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { router } from "expo-router";
import { MicOff } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { confirm } from "#/components/confirm";
import { RoleChip, UserFace, UserName, useNameOf } from "#/components/identity";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { spaceClient } from "./data";

const Role = spaces.SpaceRole;

export function roleKey(role: spaces.SpaceRole): "host" | "cohost" | "speaker" | "listener" {
  if (role === Role.HOST) return "host";
  if (role === Role.COHOST) return "cohost";
  if (role === Role.SPEAKER) return "speaker";
  return "listener";
}

/**
 * Runs something a person does in a room (a hand, a stage invitation, a
 * mute): failures in the API's words, an optional word of success, and the
 * lists of people read again, since not every change comes back as an event.
 */
export function useRoomAction(spaceId: string) {
  const queryClient = useQueryClient();
  return async (call: () => Promise<unknown>, said?: () => void) => {
    try {
      const answered = await asAccount(async () => {
        await call();
        return true;
      });
      if (!answered) return;
      said?.();
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "spaces" }));
    }
    void queryClient.invalidateQueries({ queryKey: spacesKeys.everyParticipants(spaceId) });
  };
}

/** Someone on stage: a big face that lights up while they talk. */
export function StageTile({
  participant,
  voices,
  onOpen,
}: {
  participant: spaces.SpaceParticipant;
  voices: Voices;
  onOpen(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  const user = participant.user;
  const id = user?.id ?? "";
  const speaking = voices.speaking.has(id);
  // Outside the room there is no connection to tell who is muted.
  const muted = voices.connected.has(id) && !voices.open.has(id);
  const role = roleKey(participant.role);
  return (
    <Pressable
      testID="stage-person"
      accessibilityRole="button"
      accessibilityLabel={t(`room.personLabel.${role}`, { name: nameOf({ user: user }) })}
      accessibilityState={{ selected: speaking }}
      onPress={onOpen}
      className="w-1/3 items-center gap-1.5 p-2"
    >
      <View
        className="rounded-[22px] p-1"
        style={{ backgroundColor: speaking ? colors.lime : "transparent" }}
      >
        <UserFace link={false} user={user} size="lg" outlined />
        {muted && (
          <View
            accessibilityLabel={t("room.mutedLabel")}
            className="absolute -right-1 -bottom-1 size-6 items-center justify-center rounded-full border-2 border-ink bg-surface"
          >
            <MicOff size={13} color={colors["ink-soft"]} />
          </View>
        )}
      </View>
      <UserName link={false} user={user} size="sm" className="font-bold text-ink" />
      <RoleChip personRole={role} />
    </Pressable>
  );
}

/** Someone in the audience: a small face, a raised hand when it is up. */
export function AudienceTile({
  participant,
  onOpen,
}: {
  participant: spaces.SpaceParticipant;
  onOpen(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  return (
    <Pressable
      testID="audience-person"
      accessibilityRole="button"
      accessibilityLabel={t("room.personLabel.listener", {
        name: nameOf({ user: participant.user }),
      })}
      onPress={onOpen}
      className="w-1/4 items-center gap-1 p-1.5"
    >
      <View>
        <UserFace link={false} user={participant.user} outlined />
        {participant.handRaisedAt && (
          <Text
            accessibilityLabel={t("room.handUpLabel")}
            className="absolute -top-2 -right-2 text-lg"
          >
            ✋
          </Text>
        )}
      </View>
      <UserName
        link={false}
        user={participant.user}
        size="xs"
        className="font-bold text-ink-soft"
      />
    </Pressable>
  );
}

/**
 * What the viewer can do about one person in the room: see their profile
 * and, as a moderator, bring them on stage, send them back, mute, name a
 * co-host, hand the room over, remove or ban (the last ones asked first).
 */
export function PersonSheet({
  space,
  participant,
  onClose,
}: {
  space: spaces.Space;
  participant: spaces.SpaceParticipant | null;
  onClose(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id ?? "";
  const run = useRoomAction(space.id);
  const user = participant?.user;
  if (!participant || !user) return null;
  const spaceId = space.id;
  const userId = user.id;
  const name = nameOf({ user: user });
  const myRole = space.viewer?.role ?? Role.UNSPECIFIED;
  const iAmHost = myRole === Role.HOST;
  // The host cannot be touched; a co-host only by the host.
  const mayModerate =
    space.state === spaces.SpaceState.LIVE &&
    userId !== myId &&
    isModerator(myRole) &&
    participant.role !== Role.HOST &&
    (participant.role !== Role.COHOST || iAmHost);
  const staged = onStage(participant.role);
  const service = spaceClient();

  const askFirst = (title: string, body: string, label: string, action: () => void) =>
    void confirm({
      title: title,
      description: body,
      confirmLabel: label,
      danger: true,
      onConfirm: action,
    });
  const remove = (ban: boolean) =>
    askFirst(
      t(ban ? "confirm.banTitle" : "common:people.removeTitle", { name }),
      t(ban ? "confirm.banBody" : "confirm.removeBody"),
      t(ban ? "person.ban" : "common:people.remove"),
      () =>
        void run(
          () => service.removeParticipant({ spaceId, userId, ban }),
          () => say(SPACES_ANSWERS, ban ? "toast.banned" : "common:people.removed", { name }),
        ),
    );

  const actions: SheetAction[] = [
    {
      key: "profile",
      label: t("person.profile"),
      onPress: () => router.push(`/u/${user.handle}`),
    },
  ];
  if (mayModerate && !staged) {
    actions.push({
      key: "stage",
      label: t(participant.handRaisedAt ? "person.bringUp" : "person.inviteToStage"),
      onPress: () =>
        void run(
          () => service.inviteToStage({ spaceId, userId }),
          () =>
            say(SPACES_ANSWERS, participant.handRaisedAt ? "toast.onStage" : "toast.stageInvited", {
              name,
            }),
        ),
    });
    if (participant.stageInvited || participant.handRaisedAt)
      actions.push({
        key: "lower",
        label: t(participant.stageInvited ? "person.withdrawInvite" : "person.lowerHand"),
        onPress: () => void run(() => service.moveToAudience({ spaceId, userId })),
      });
  }
  if (mayModerate && staged) {
    actions.push(
      {
        key: "mute",
        label: t("person.mute"),
        onPress: () =>
          void run(
            () => service.muteSpeaker({ spaceId, userId }),
            () => say(SPACES_ANSWERS, "toast.muted", { name }),
          ),
      },
      {
        key: "audience",
        label: t("person.toAudience"),
        onPress: () => void run(() => service.moveToAudience({ spaceId, userId })),
      },
    );
    if (iAmHost)
      actions.push(
        {
          key: "cohost",
          label: t(
            participant.role === Role.COHOST
              ? "common:people.removeCohost"
              : "common:people.makeCohost",
          ),
          onPress: () =>
            void run(
              () =>
                service.setCohost({ spaceId, userId, cohost: participant.role !== Role.COHOST }),
              participant.role === Role.COHOST
                ? undefined
                : () => say(SPACES_ANSWERS, "toast.cohostNamed", { name }),
            ),
        },
        {
          key: "transfer",
          label: t("common:people.giveHost"),
          onPress: () =>
            askFirst(
              t("common:people.giveHostTitle", { name }),
              t("confirm.transferBody"),
              t("common:people.giveHost"),
              () =>
                void run(
                  async () => {
                    await answerSpace(
                      queryClient,
                      spaceId,
                      service.transferHost({ spaceId, userId }),
                    );
                  },
                  () => say(SPACES_ANSWERS, "toast.transferred", { name }),
                ),
            ),
        },
      );
  }
  if (mayModerate)
    actions.push(
      {
        key: "remove",
        label: t("common:people.remove"),
        destructive: true,
        onPress: () => remove(false),
      },
      { key: "ban", label: t("person.ban"), destructive: true, onPress: () => remove(true) },
    );

  return (
    <ActionSheet
      visible
      title={`${name}・${t(`common:people.role.${roleKey(participant.role)}`)}`}
      actions={actions}
      onClose={onClose}
    />
  );
}
