import { useMutation, useQueryClient } from "@tanstack/react-query";
import { plans, toDate } from "@tokuly/api";
import { quoted } from "@tokuly/core/format";
import {
  answerPoll,
  deadlineText,
  dropPoll,
  planKeys,
  slotText,
  takesAnswers,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { router, Stack } from "expo-router";
import {
  BellRing,
  Crown,
  DoorOpen,
  Lock,
  LockOpen,
  MoreHorizontal,
  PartyPopper,
  Pencil,
  Share2,
  Trash2,
  UserMinus,
  UserPlus,
} from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { UserFace, UserRow, useNameOf } from "#/components/identity";
import { UnsavedForms, useLeaveForms } from "#/components/leave-guard";
import { notRead, Page, Section } from "#/components/page";
import { PeoplePickerSheet } from "#/components/people-picker";
import { TextLinkCard } from "#/features/engagement/link-card";
import { useShareLink } from "#/features/engagement/share-sheet";
import { useMe } from "#/features/session/store";
import { useNow } from "#/lib/clock";
import { useLeavesOnceGone } from "#/lib/once-gone";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { asPollViewer, showPlanError } from "../actions";
import { usePlanZone, usePoll } from "../data";
import { PlanMissing } from "../parts";
import { AnswerPanel } from "./answer-panel";
import { EditPollSheet, FinalizeSheet } from "./manage";
import { PollStatusChip } from "./poll-card";
import { ResultsGrid } from "./results-grid";

/**
 * A date poll (`/plans/polls/<id or short id>`): the best day so far, the
 * viewer's ○△×, everyone's answers and who is in it. Its creator decides
 * the day (and the poll becomes a plan), edits it, invites friends and
 * takes people out.
 */
export function PollScreen({ pollId }: { pollId: string }) {
  const query = usePoll(pollId);
  const { shown: poll, leaving, leave } = useLeavesOnceGone(query.data ?? undefined);
  if (!poll || (!leaving && notRead(query))) return <PlanMissing query={query} />;
  return (
    <UnsavedForms>
      <LoadedPoll pollId={pollId} poll={poll} go={leave} />
    </UnsavedForms>
  );
}

function LoadedPoll({
  pollId,
  poll,
  go,
}: {
  /** As in the address: what the poll is kept under. */
  pollId: string;
  poll: plans.Poll;
  go(to: () => void): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(["plans", "mobile", "common"]);
  const { colors } = useTheme();
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  const leaveForms = useLeaveForms();
  const now = useNow(30_000);
  const myId = useMe()?.user?.id ?? "";
  const [menu, setMenu] = useState(false);
  const [sheet, setSheet] = useState<"finalize" | "edit" | "invite" | null>(null);

  const open = takesAnswers(poll, now);
  const finalized = poll.status === plans.PollStatus.FINALIZED;
  const deadline = toDate(poll.deadline);
  const best = poll.slots.find((slot) => slot.id === poll.bestSlotId);
  const final = poll.slots.find((slot) => slot.id === poll.finalSlotId);
  /** What the box of the best day is as tall as, while no day is. */
  const standing = best ?? poll.slots[0];
  const webPage = `/plans/polls/${poll.shortId || poll.id}`;

  const answered = <A extends { poll?: plans.Poll }>(request: Promise<A>) =>
    answerPoll(queryClient, poll, request);
  const gone = (why: "poll.left" | "poll.deleted") => {
    say(PLANS_ANSWERS, why);
    dropPoll(queryClient, poll.id);
    go(() => leaveForms(() => router.dismissTo("/plans?tab=polls")));
    queryClient.removeQueries({ queryKey: planKeys.poll(poll.id) });
    queryClient.removeQueries({ queryKey: planKeys.poll(poll.shortId) });
  };
  const close = useMutation({
    mutationFn: () => asPollViewer((service) => answered(service.closePoll({ pollId: poll.id }))),
    onSuccess: (response) => {
      if (response) say(PLANS_ANSWERS, "poll.closed");
    },
    onError: showPlanError,
  });
  const reopen = useMutation({
    mutationFn: () => asPollViewer((service) => answered(service.reopenPoll({ pollId: poll.id }))),
    onSuccess: (response) => {
      if (response) say(PLANS_ANSWERS, "poll.reopened");
    },
    onError: showPlanError,
  });
  const remind = useMutation({
    mutationFn: () =>
      asPollViewer((service) => service.remindPollParticipants({ pollId: poll.id })),
    onSuccess: (response) => {
      if (!response) return;
      say(PLANS_ANSWERS, response.remindedCount > 0 ? "poll.reminded" : "poll.remindedNone", {
        count: response.remindedCount,
      });
    },
    onError: showPlanError,
  });
  const leave = useMutation({
    mutationFn: () => asPollViewer((service) => service.leavePoll({ pollId: poll.id })),
    onSuccess: (response) => response && gone("poll.left"),
    onError: showPlanError,
  });
  const invite = useMutation({
    mutationFn: (userIds: string[]) =>
      asPollViewer((service) => answered(service.inviteToPoll({ pollId: poll.id, userIds }))),
    onSuccess: (response) => {
      if (!response) return;
      setSheet(null);
      say(PLANS_ANSWERS, response.invitedCount > 0 ? "people.invited" : "people.invitedNone", {
        count: response.invitedCount,
      });
    },
    onError: showPlanError,
  });
  const remove = useMutation({
    mutationFn: (userId: string) =>
      asPollViewer((service) =>
        answered(service.removePollParticipant({ pollId: poll.id, userId })),
      ),
    onSuccess: (response) => {
      if (response) say(PLANS_ANSWERS, "people.removed");
    },
    onError: showPlanError,
  });
  const destroy = useMutation({
    mutationFn: () => asPollViewer((service) => service.deletePoll({ pollId: poll.id })),
    onSuccess: (response) => response && gone("poll.deleted"),
    onError: showPlanError,
  });

  const askFirst = (title: string, body: string, label: string, run: () => Promise<unknown>) =>
    void confirm({
      title: title,
      description: body,
      confirmLabel: label,
      danger: true,
      send: run,
    });
  // To a chat, as on the web, and to other apps.
  const share = useShareLink(webPage, poll.title);
  const status = poll.status;
  const actions: SheetAction[] = [
    {
      key: "share",
      label: t("mobile:plans.sharePoll"),
      icon: <Share2 size={20} color={colors.ink} />,
      onPress: share.open,
    },
    ...(poll.mine && status === plans.PollStatus.OPEN
      ? [
          {
            key: "invite",
            label: t("plans:poll.menu.invite"),
            icon: <UserPlus size={20} color={colors.ink} />,
            onPress: () => setSheet("invite"),
          },
          {
            key: "remind",
            label: t("plans:poll.menu.remind"),
            icon: <BellRing size={20} color={colors.ink} />,
            onPress: () => remind.mutate(),
          },
          {
            key: "edit",
            label: t("plans:poll.menu.edit"),
            icon: <Pencil size={20} color={colors.ink} />,
            onPress: () => setSheet("edit"),
          },
          {
            key: "close",
            label: t("plans:poll.menu.close"),
            icon: <Lock size={20} color={colors.ink} />,
            onPress: () => close.mutate(),
          },
        ]
      : []),
    ...(poll.mine && status === plans.PollStatus.CLOSED
      ? [
          {
            key: "reopen",
            label: t("plans:poll.menu.reopen"),
            icon: <LockOpen size={20} color={colors.ink} />,
            onPress: () => reopen.mutate(),
          },
        ]
      : []),
    poll.mine
      ? {
          key: "delete",
          label: t("plans:poll.menu.delete"),
          icon: <Trash2 size={20} color={colors["word-danger"]} />,
          destructive: true,
          onPress: () =>
            askFirst(
              t("plans:poll.deleteTitle"),
              t("plans:poll.deleteBody"),
              t("plans:poll.menu.delete"),
              () => destroy.mutateAsync(),
            ),
        }
      : {
          key: "leave",
          label: t("plans:poll.menu.leave"),
          icon: <DoorOpen size={20} color={colors["word-danger"]} />,
          destructive: true,
          onPress: () =>
            askFirst(
              t("plans:poll.leaveTitle"),
              t("plans:poll.leaveBody"),
              t("plans:poll.menu.leave"),
              () => leave.mutateAsync(),
            ),
        },
  ];

  return (
    <Page
      testID="poll-screen"
      refresh={() => queryClient.invalidateQueries({ queryKey: planKeys.poll(pollId) })}
    >
      <Stack.Screen
        options={{
          title: poll.title,
          headerRight: () => (
            <IconButton
              testID="poll-menu"
              label={t("plans:poll.menu.label")}
              icon={<MoreHorizontal size={22} color={colors.ink} />}
              onPress={() => setMenu(true)}
            />
          ),
        }}
      />
      <Card className="gap-3 p-4">
        <View className="flex-row items-start gap-3">
          <View className="size-16 items-center justify-center rounded-2xl border-2 border-ink bg-sky">
            <Text className="text-4xl leading-[52px]">🗳️</Text>
          </View>
          <View className="flex-1 gap-1.5">
            <Text testID="poll-title" className="text-2xl font-black leading-8 text-ink">
              {poll.title}
            </Text>
            <View className="flex-row flex-wrap items-center gap-1.5">
              <PollStatusChip poll={poll} />
              <Text testID="poll-answered" className="text-sm font-bold text-ink-soft">
                {t("plans:poll.answered", {
                  answered: poll.answeredCount,
                  total: poll.participantCount,
                })}
              </Text>
            </View>
          </View>
        </View>
        {poll.description ? <Text className="leading-6 text-ink">{poll.description}</Text> : null}
        <TextLinkCard text={poll.description} preview={poll.linkPreview} />
        <View className="flex-row items-center gap-2">
          <UserFace user={poll.creator} size="xs" />
          <Text className="text-sm font-bold text-ink-faint">
            {t("plans:poll.by", { name: nameOf({ user: poll.creator }) })}
          </Text>
        </View>
        {deadline && !finalized && (
          <Text className="text-sm font-bold text-ink-soft">
            ⏰ {t("plans:poll.deadline", { time: deadlineText(deadline, i18n.language, zone) })}
          </Text>
        )}
        {final ? (
          <View testID="poll-final" className="gap-1 rounded-2xl border-2 border-ink bg-lime p-4">
            <Text className="text-sm font-black" style={{ color: INK_ON_BRIGHT }}>
              🎉 {t("plans:poll.finalTitle")}
            </Text>
            <Text className="text-xl font-black" style={{ color: INK_ON_BRIGHT }}>
              {slotText(final, i18n.language, zone)}
            </Text>
            {poll.planId ? (
              <View className="pt-2">
                <Button
                  testID="poll-open-plan"
                  variant="secondary"
                  size="sm"
                  onPress={() => router.push(`/plans/${poll.planId}`)}
                >
                  {t("plans:poll.openPlan")}
                </Button>
              </View>
            ) : null}
          </View>
        ) : (
          standing && (
            // As tall before the first answer as after it: one that comes in moves nothing.
            <View
              testID={best && "poll-best"}
              className={`rounded-2xl border-2 p-4 ${best ? "border-ink bg-sun" : "border-transparent bg-surface-2"}`}
            >
              <View
                className={`gap-0.5 ${best ? "" : "opacity-0"}`}
                accessibilityElementsHidden={!best}
                importantForAccessibility={best ? "auto" : "no-hide-descendants"}
              >
                <View className="flex-row items-center gap-1">
                  <Crown size={14} color={INK_ON_BRIGHT} />
                  <Text className="text-sm font-black" style={{ color: INK_ON_BRIGHT }}>
                    {t("plans:poll.bestTitle")}
                  </Text>
                </View>
                <Text className="text-xl font-black" style={{ color: INK_ON_BRIGHT }}>
                  {slotText(standing, i18n.language, zone)}
                </Text>
                <Text className="text-sm font-bold" style={{ color: INK_ON_BRIGHT }}>
                  ○{standing.yesCount} △{standing.maybeCount} ×{standing.noCount}
                </Text>
              </View>
              {!best && (
                <View className="absolute inset-0 items-center justify-center px-4">
                  <Text className="text-center text-sm font-bold text-ink-soft">
                    {t("plans:poll.noAnswersYet")}
                  </Text>
                </View>
              )}
            </View>
          )
        )}
        {poll.mine && !finalized && (
          <Button
            testID="poll-finalize-open"
            variant="lime"
            block
            icon={<PartyPopper size={18} color={INK_ON_BRIGHT} />}
            disabled={poll.answeredCount === 0}
            onPress={() => setSheet("finalize")}
          >
            {t("plans:poll.finalize")}
          </Button>
        )}
        {poll.openToFriends && !finalized && (
          <Button
            testID="poll-share-link"
            variant="secondary"
            block
            icon={<Share2 size={16} color={colors.ink} />}
            onPress={share.open}
          >
            {t("mobile:plans.sharePoll")}
          </Button>
        )}
      </Card>

      <AnswerPanel key={poll.id} poll={poll} open={open} zone={zone} />
      <ResultsGrid poll={poll} zone={zone} />

      <View className="gap-2">
        <View className="px-1">
          <Heading level={3}>{t("plans:poll.people", { count: poll.participants.length })}</Heading>
        </View>
        <Section>
          {poll.participants.map((participant) => (
            <UserRow
              key={participant.user?.id}
              user={participant.user}
              size="sm"
              hideHandle
              note={
                <Text className="text-sm text-ink-soft">
                  {participant.comment
                    ? quoted(i18n.language, participant.comment)
                    : participant.answers.length > 0
                      ? t("plans:poll.didAnswer")
                      : t("plans:poll.notAnswered")}
                </Text>
              }
            >
              {poll.mine && participant.user && participant.user.id !== myId && (
                <Pressable
                  testID={`poll-remove-${participant.user.handle}`}
                  accessibilityRole="button"
                  accessibilityLabel={t("plans:people.removeFrom", {
                    name: nameOf({ user: participant.user }),
                  })}
                  onPress={() => {
                    const user = participant.user;
                    if (!user) return;
                    askFirst(
                      t("plans:people.removeTitle", { name: nameOf({ user: user }) }),
                      t("plans:poll.removeBody"),
                      t("plans:people.remove"),
                      () => remove.mutateAsync(user.id),
                    );
                  }}
                  className="size-10 items-center justify-center rounded-full active:bg-surface-2"
                >
                  <UserMinus size={18} color={colors["ink-soft"]} />
                </Pressable>
              )}
            </UserRow>
          ))}
        </Section>
      </View>

      {sheet === "finalize" && <FinalizeSheet poll={poll} onClose={() => setSheet(null)} />}
      {sheet === "edit" && <EditPollSheet poll={poll} onClose={() => setSheet(null)} />}
      <PeoplePickerSheet
        testID="poll-invite"
        visible={sheet === "invite"}
        title={t("plans:poll.inviteTitle")}
        taken={poll.participants.flatMap((participant) =>
          participant.user ? [participant.user.id] : [],
        )}
        confirmLabel={t("plans:people.inviteConfirm")}
        loading={invite.isPending}
        onConfirm={(users) => invite.mutate(users.map((user) => user.id))}
        onClose={() => setSheet(null)}
      />

      <ActionSheet
        visible={menu}
        title={poll.title}
        actions={actions}
        onClose={() => setMenu(false)}
      />
      {share.sheet}
    </Page>
  );
}
