import { useQueryClient } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import { REFUSED } from "@tokuly/core/actions";
import { answerSpace, isModerator, onStage, spacesKeys, stageRole } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { talkerOf, type Voices } from "@tokuly/core/voice";
import { router } from "expo-router";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Ban,
  Crown,
  Hand,
  MicOff,
  ShieldCheck,
  ShieldMinus,
  UserRound,
  UserX,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { confirm } from "#/components/confirm";
import { RoleChip, UserFace, UserName, useNameOf } from "#/components/identity";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { VoiceTile } from "#/features/voice/tile";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { spaceClient } from "./data";

const Role = spaces.SpaceRole;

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
      if (answered) said?.();
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "spaces" }));
      return REFUSED;
    } finally {
      void queryClient.invalidateQueries({ queryKey: spacesKeys.everyParticipants(spaceId) });
    }
  };
}

/** Someone on stage. */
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
  const myId = useMe()?.user?.id;
  const role = stageRole(participant.role);
  return (
    <View className="w-1/3 p-1">
      <VoiceTile
        testID="stage-person"
        {...talkerOf(participant.user, voices, myId)}
        mark={<RoleChip personRole={role} />}
        label={t(`room.personLabel.${role}`, { name: nameOf(participant) })}
        onOpen={onOpen}
        className="aspect-square"
      />
    </View>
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
  const { colors } = useTheme();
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

  const askFirst = (title: string, body: string, label: string, action: () => Promise<unknown>) =>
    void confirm({
      title: title,
      description: body,
      confirmLabel: label,
      danger: true,
      send: action,
    });
  const remove = (ban: boolean) =>
    askFirst(
      t(ban ? "confirm.banTitle" : "common:people.removeTitle", { name }),
      t(ban ? "confirm.banBody" : "confirm.removeBody"),
      t(ban ? "person.ban" : "common:people.remove"),
      () =>
        run(
          () => service.removeParticipant({ spaceId, userId, ban }),
          () => say(SPACES_ANSWERS, ban ? "toast.banned" : "common:people.removed", { name }),
        ),
    );

  const actions: SheetAction[] = [
    {
      key: "profile",
      label: t("person.profile"),
      icon: <UserRound size={20} color={colors.ink} />,
      onPress: () => router.push(`/u/${user.handle}`),
    },
  ];
  if (mayModerate && !staged) {
    actions.push({
      key: "stage",
      label: t(participant.handRaisedAt ? "person.bringUp" : "person.inviteToStage"),
      icon: <ArrowUpFromLine size={20} color={colors.ink} />,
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
        icon: <Hand size={20} color={colors.ink} />,
        onPress: () => void run(() => service.moveToAudience({ spaceId, userId })),
      });
  }
  if (mayModerate && staged) {
    actions.push(
      {
        key: "mute",
        label: t("person.mute"),
        icon: <MicOff size={20} color={colors.ink} />,
        onPress: () =>
          void run(
            () => service.muteSpeaker({ spaceId, userId }),
            () => say(SPACES_ANSWERS, "toast.muted", { name }),
          ),
      },
      {
        key: "audience",
        label: t("person.toAudience"),
        icon: <ArrowDownToLine size={20} color={colors.ink} />,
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
          icon:
            participant.role === Role.COHOST ? (
              <ShieldMinus size={20} color={colors.ink} />
            ) : (
              <ShieldCheck size={20} color={colors.ink} />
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
          icon: <Crown size={20} color={colors.ink} />,
          onPress: () =>
            askFirst(
              t("common:people.giveHostTitle", { name }),
              t("confirm.transferBody"),
              t("common:people.giveHost"),
              () =>
                run(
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
        icon: <UserX size={20} color={colors["word-danger"]} />,
        destructive: true,
        onPress: () => remove(false),
      },
      {
        key: "ban",
        label: t("person.ban"),
        icon: <Ban size={20} color={colors["word-danger"]} />,
        destructive: true,
        onPress: () => remove(true),
      },
    );

  return (
    <ActionSheet
      visible
      title={`${name} · ${t(`common:people.role.${stageRole(participant.role)}`)}`}
      actions={actions}
      onClose={onClose}
    />
  );
}
