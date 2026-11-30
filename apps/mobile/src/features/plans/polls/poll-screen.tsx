import { useMutation, useQueryClient } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import { answerPoll, nameOf, rememberPlan } from "@tokuly/core/plans";
import { router } from "expo-router";
import { Check } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Avatar } from "#/components/avatar";
import { Button } from "#/components/button";
import { EmptyState, Page, Row, Section, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { useNow } from "#/features/map/clock";
import { useMe } from "#/features/session/store";
import { webScreenHref } from "#/features/web/handoff";
import { sticker, useTheme } from "#/lib/theme";
import { showPlanError } from "../actions";
import { usePlanZone } from "../data";
import { Chip } from "../parts";
import { pollClient, usePoll } from "./data";
import { ANSWER_MARK, slotLabel, slotText, statusKey, takesAnswers } from "./model";

const STATUS_BOX = { open: "bg-lime", closed: "bg-surface-2", finalized: "bg-sun" } as const;
const ANSWERS = [
  { answer: plans.PollAnswer.YES, key: "yes", box: "bg-lime" },
  { answer: plans.PollAnswer.MAYBE, key: "maybe", box: "bg-sun" },
  { answer: plans.PollAnswer.NO, key: "no", box: "bg-pink" },
] as const;

/**
 * A date poll: the candidates with their ○△× tallies, the viewer's own
 * answers and a word, everyone's answers, and for its creator the choice
 * that turns it into a plan. Inviting, editing, reminding and deleting stay
 * on the web.
 */
export function PollScreen({ pollId }: { pollId: string }) {
  const { t, i18n } = useTranslation(["plans", "mobile"]);
  const zone = usePlanZone();
  const now = useNow();
  const query = usePoll(pollId);
  const [finalizing, setFinalizing] = useState(false);
  const poll = query.data;
  if (query.isPending) return <Spinner />;
  if (!poll)
    return (
      <Page testID="poll-missing">
        <EmptyState emoji="🗳️" title={t("poll.notFound")} body={t("poll.notFoundBody")} />
      </Page>
    );
  const status = statusKey(poll, now);
  const best = poll.slots.find((slot) => slot.id === poll.bestSlotId);
  const final = poll.slots.find((slot) => slot.id === poll.finalSlotId);

  return (
    <Page testID="poll-screen">
      <View className="gap-1.5">
        <Chip label={t(`poll.status.${status}`)} box={STATUS_BOX[status]} />
        <Text className="text-2xl font-black text-ink">{poll.title}</Text>
        {poll.creator && (
          <Text className="text-sm font-bold text-ink-soft">
            {t("poll.by", { name: nameOf(poll.creator) })} ·{" "}
            {t("poll.answered", { answered: poll.answeredCount, total: poll.participantCount })}
          </Text>
        )}
        {poll.description !== "" && <Text className="text-base text-ink">{poll.description}</Text>}
      </View>

      {final ? (
        <Highlight
          testID="poll-final"
          title={t("poll.finalTitle")}
          text={slotText(final, i18n.language, zone)}
        >
          {poll.planId !== "" && (
            <Button
              testID="poll-open-plan"
              variant="secondary"
              block
              onPress={() => router.push(`/plans/${poll.planId}`)}
            >
              {t("poll.openPlan")}
            </Button>
          )}
        </Highlight>
      ) : best ? (
        <Highlight
          testID="poll-best"
          title={t("poll.bestTitle")}
          text={slotText(best, i18n.language, zone)}
        >
          {poll.mine && (
            <Button
              testID="poll-finalize"
              variant="secondary"
              block
              onPress={() => setFinalizing(true)}
            >
              {t("poll.finalize")}
            </Button>
          )}
        </Highlight>
      ) : (
        <Text className="text-sm font-bold text-ink-soft">{t("poll.noAnswersYet")}</Text>
      )}

      {takesAnswers(poll, now) ? (
        <MyAnswers key={poll.updatedAt?.seconds.toString()} poll={poll} />
      ) : (
        <Text className="text-sm font-bold text-ink-soft">
          {final ? t("poll.finalizedHint") : t("poll.closedHint")}
        </Text>
      )}

      <Everyone poll={poll} />

      <Section>
        <Row
          testID="poll-on-web"
          label={t("mobile:plans.openOnWeb")}
          hint={`${t("poll.menu.invite")}・${t("poll.menu.edit")}・${t("poll.menu.remind")}`}
          onPress={() =>
            router.push(webScreenHref(`/plans/polls/${poll.shortId || poll.id}`) as never)
          }
        />
      </Section>
      {poll.mine && !final && (
        <FinalizeSheet poll={poll} visible={finalizing} onClose={() => setFinalizing(false)} />
      )}
    </Page>
  );
}

function Highlight({
  testID,
  title,
  text,
  children,
}: {
  testID: string;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View testID={testID} className="gap-2 rounded-card bg-sun p-4" style={sticker(colors)}>
      <Text className="text-sm font-black text-ink-soft">{title}</Text>
      <Text className="text-xl font-black text-ink">{text}</Text>
      {children}
    </View>
  );
}

/** The viewer's ○△× for each candidate and a word, sent together. */
function MyAnswers({ poll }: { poll: plans.Poll }) {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  const me = useMe()?.user?.id;
  const mine = poll.participants.find((participant) => participant.user?.id === me);
  const [answers, setAnswers] = useState<Record<string, plans.PollAnswer>>(() =>
    Object.fromEntries(
      poll.slots.flatMap((slot) =>
        slot.myAnswer !== plans.PollAnswer.UNSPECIFIED ? [[slot.id, slot.myAnswer]] : [],
      ),
    ),
  );
  const [comment, setComment] = useState(mine?.comment ?? "");
  const send = useMutation({
    mutationFn: () =>
      answerPoll(
        queryClient,
        poll,
        pollClient().answerPoll({
          pollId: poll.id,
          answers: poll.slots.flatMap((slot) =>
            answers[slot.id] ? [{ slotId: slot.id, answer: answers[slot.id] }] : [],
          ),
          comment: comment.trim(),
        }),
      ),
    onError: showPlanError,
  });
  const partial = poll.slots.some((slot) => !answers[slot.id]);

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between px-1">
        <Text className="text-sm font-bold text-ink-soft">{t("poll.yourAnswers")}</Text>
        <Button
          testID="poll-all-yes"
          variant="ghost"
          size="sm"
          onPress={() =>
            setAnswers(
              Object.fromEntries(poll.slots.map((slot) => [slot.id, plans.PollAnswer.YES])),
            )
          }
        >
          {t("poll.allYes")}
        </Button>
      </View>
      {poll.slots.map((slot, index) => {
        const label = slotLabel(slot, i18n.language, zone);
        return (
          <View
            key={slot.id}
            testID={`poll-slot-${index}`}
            className="flex-row items-center gap-2 rounded-card bg-surface px-3 py-2"
          >
            <View className="flex-1">
              <Text className="text-base font-black text-ink">{label.day}</Text>
              {label.time && <Text className="text-xs font-bold text-ink-soft">{label.time}</Text>}
            </View>
            {ANSWERS.map(({ answer, key, box }) => {
              const selected = answers[slot.id] === answer;
              return (
                <Pressable
                  key={key}
                  testID={`poll-slot-${index}-${key}`}
                  accessibilityRole="radio"
                  accessibilityLabel={t(`poll.answer.${key}`)}
                  accessibilityState={{ selected }}
                  onPress={() => setAnswers({ ...answers, [slot.id]: answer })}
                  className={`h-11 w-11 items-center justify-center rounded-full ${selected ? box : "bg-surface-2"}`}
                  style={selected ? sticker(colors, "sm") : undefined}
                >
                  <Text className="text-lg font-black text-ink">{ANSWER_MARK[answer]}</Text>
                </Pressable>
              );
            })}
          </View>
        );
      })}
      <TextField
        testID="poll-comment"
        label={t("poll.comment")}
        placeholder={t("poll.commentPlaceholder")}
        value={comment}
        maxLength={140}
        onChangeText={setComment}
      />
      {partial && <Text className="px-1 text-xs text-ink-faint">{t("poll.partial")}</Text>}
      <Button
        testID="poll-send"
        size="lg"
        block
        loading={send.isPending}
        icon={send.isSuccess ? <Check size={18} color={colors["on-brand"]} /> : undefined}
        onPress={() => send.mutate()}
      >
        {poll.answeredByMe ? t("poll.updateAnswer") : t("poll.sendAnswer")}
      </Button>
    </View>
  );
}

/** The tallies of each candidate, then who answered what. */
function Everyone({ poll }: { poll: plans.Poll }) {
  const { t, i18n } = useTranslation("plans");
  const zone = usePlanZone();
  const answered = poll.participants.filter((participant) => participant.answers.length > 0);
  return (
    <Section title={t("poll.everyone")}>
      {poll.slots.map((slot) => (
        <View key={slot.id} className="flex-row items-center gap-2 px-4 py-2">
          <Text numberOfLines={1} className="flex-1 text-sm font-black text-ink">
            {slotText(slot, i18n.language, zone)}
          </Text>
          <Text className="text-sm font-black text-ink-soft">
            ○{slot.yesCount} △{slot.maybeCount} ×{slot.noCount}
          </Text>
        </View>
      ))}
      {poll.participants.map((participant) => {
        const user = participant.user;
        if (!user) return null;
        const marks = poll.slots
          .map((slot) => {
            const answer = participant.answers.find((given) => given.slotId === slot.id)?.answer;
            return answer ? ANSWER_MARK[answer] : "-";
          })
          .join(" ");
        return (
          <View
            key={user.id}
            testID={`poll-participant-${user.handle}`}
            className="flex-row items-center gap-3 px-4 py-2"
          >
            <Avatar user={user} size="sm" />
            <View className="flex-1">
              <Text numberOfLines={1} className="font-black text-ink">
                {nameOf(user)}
              </Text>
              <Text numberOfLines={2} className="text-xs text-ink-soft">
                {participant.answers.length > 0
                  ? [marks, participant.comment].filter(Boolean).join(" · ")
                  : t("poll.notAnswered")}
              </Text>
            </View>
          </View>
        );
      })}
      {answered.length === 0 && (
        <Text className="px-4 py-3 text-sm text-ink-soft">{t("poll.gridEmpty")}</Text>
      )}
    </Section>
  );
}

/** The creator picks the day (the suggestion first) and the poll becomes a plan. */
function FinalizeSheet({
  poll,
  visible,
  onClose,
}: {
  poll: plans.Poll;
  visible: boolean;
  onClose(): void;
}) {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  const [chosen, setChosen] = useState(poll.bestSlotId);
  const finalize = useMutation({
    mutationFn: () =>
      answerPoll(
        queryClient,
        poll,
        pollClient().finalizePoll({ pollId: poll.id, slotId: chosen, description: "" }),
      ),
    onSuccess: ({ plan }) => {
      onClose();
      if (!plan) return;
      rememberPlan(queryClient, plan);
      router.push(`/plans/${plan.id}`);
    },
    onError: showPlanError,
  });
  return (
    <Sheet visible={visible} onClose={onClose} testID="poll-finalize-sheet">
      <View className="gap-3 px-3 pt-1">
        <Text className="text-xl font-black text-ink">{t("poll.finalizeTitle")}</Text>
        <Text className="-mt-2 text-sm text-ink-soft">{t("poll.finalizeLead")}</Text>
        <View accessibilityRole="radiogroup" className="gap-1">
          {poll.slots.map((slot, index) => {
            const selected = chosen === slot.id;
            return (
              <Pressable
                key={slot.id}
                testID={`poll-finalize-slot-${index}`}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setChosen(slot.id)}
                className={`flex-row items-center gap-2 rounded-2xl px-3 py-2.5 ${selected ? "bg-brand-soft" : "active:bg-surface-2"}`}
              >
                <Text className="flex-1 text-base font-black text-ink">
                  {slotText(slot, i18n.language, zone)}
                </Text>
                <Text className="text-sm font-bold text-ink-soft">
                  ○{slot.yesCount} △{slot.maybeCount}
                </Text>
                {selected && <Check size={18} color={colors.brand} />}
              </Pressable>
            );
          })}
        </View>
        <Button
          testID="poll-finalize-confirm"
          size="lg"
          block
          disabled={chosen === ""}
          loading={finalize.isPending}
          onPress={() => finalize.mutate()}
        >
          {t("poll.finalizeConfirm")}
        </Button>
      </View>
    </Sheet>
  );
}
