import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { fromDate, plans, toDate } from "@tokuly/api";
import { quoted } from "@tokuly/core/format";
import {
  ANSWER_MARK,
  buildSlots,
  deadlineText,
  dropPoll,
  slotDay,
  slotLabel,
  slotText,
  takesAnswers,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import {
  ANSWER_COMMENT_MAX,
  answerCommentRule,
  PLACE_NAME_MAX,
  POLL_ANSWER_FIELD_OF_REASON,
  POLL_DESCRIPTION_MAX,
  POLL_EDIT_FIELD_OF_REASON,
  POLL_FINALIZE_FIELD_OF_REASON,
  POLL_TITLE_MAX,
  placeNameRule,
  pollDeadlineRule,
  pollDescriptionRule,
  pollTitleRule,
} from "@tokuly/core/plans/rules";
import {
  BellRing,
  Crown,
  DoorOpen,
  Link2,
  Lock,
  LockOpen,
  MoreHorizontal,
  PartyPopper,
  Pencil,
  Send,
  Trash2,
  UserMinus,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserName, UserRow, useNameOf } from "#/components/identity";
import { UnsavedForms, useLeaveForms, useUnsavedForm } from "#/components/leave-guard";
import { PeoplePickerDialog } from "#/components/people-picker";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Button, buttonLook } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { ConfirmDialog } from "#/components/ui/confirm";
import { FieldRow } from "#/components/ui/field";
import { oweFocus } from "#/components/ui/focus-place";
import { reasonOf, savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { IconTile } from "#/components/ui/icon-tile";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { ShareToChat } from "#/features/chat";
import { EmojiPicker, TextLinkCard } from "#/features/engagement";
import { copyAndSay } from "#/lib/clipboard";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { answerPoll, keys, pollClient, rememberPlan, usePoll } from "../api";
import { fromDateTimeInput, planTimeZone, toDateTimeInput } from "../dates";
import { DatePicker } from "./date-picker";
import { PollStatusChip } from "./poll-card";

const ANSWERS = [
  { answer: plans.PollAnswer.YES, key: "yes", tone: "bg-lime text-[#17122b]" },
  { answer: plans.PollAnswer.MAYBE, key: "maybe", tone: "bg-sun text-[#17122b]" },
  { answer: plans.PollAnswer.NO, key: "no", tone: "bg-pink text-[#17122b]" },
] as const;

/** `/plans/polls/<id or short id>`: answer a date poll, see everyone's answers, and turn it into a plan. */
export function PollScreen({ pollId }: { pollId: string }) {
  const { t } = useTranslation("plans");
  const query = usePoll(pollId);
  const poll = query.data;
  if (notRead(query) || !poll)
    return (
      <Page title={t("poll.title")} back="/plans">
        <NotRead
          query={query}
          namespace="plans"
          loading={
            <>
              <Skeleton className="h-40 rounded-card" />
              <Skeleton className="mt-4 h-64 rounded-card" />
            </>
          }
          gone={
            <Link to="/plans" search={{ tab: "polls" }} className={buttonLook()}>
              {t("plan.backToPlans")}
            </Link>
          }
        />
      </Page>
    );
  return (
    <UnsavedForms>
      <LoadedPoll poll={poll} />
    </UnsavedForms>
  );
}

function LoadedPoll({ poll }: { poll: plans.Poll }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("plans");
  const me = useMe();
  const myId = me?.user?.id ?? "";
  const navigate = useNavigate();
  const leaveForms = useLeaveForms();
  const queryClient = useQueryClient();
  const now = useNow();
  const [finalizing, setFinalizing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [confirming, setConfirming] = useState<
    { kind: "delete" } | { kind: "leave" } | { kind: "remove"; participant: plans.PollParticipant }
  >();

  const open = takesAnswers(poll, now);
  const finalized = poll.status === plans.PollStatus.FINALIZED;
  const link = `${window.location.origin}/plans/polls/${poll.shortId || poll.id}`;
  const deadline = toDate(poll.deadline);
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: "plans" }));
  // Every answer to a change of the poll is a read of it (`answerPoll`).
  const answered = <A extends { poll?: plans.Poll }>(request: Promise<A>) =>
    answerPoll(queryClient, poll, request);
  const gone = () => {
    dropPoll(queryClient, poll.id);
    oweFocus();
    void leaveForms(async () => {
      await navigate({ to: "/plans", search: { tab: "polls" } });
      // Gone once the page is left: whoever comes back to it is told so, and nothing reads it again.
      queryClient.setQueryData(keys.poll(poll.id), null);
      queryClient.setQueryData(keys.poll(poll.shortId), null);
    });
  };

  const close = useMutation({
    mutationFn: () => answered(pollClient().closePoll({ pollId: poll.id })),
    onSuccess: () => {
      say(PLANS_ANSWERS, "poll.closed");
    },
    onError,
  });
  const reopen = useMutation({
    mutationFn: () => answered(pollClient().reopenPoll({ pollId: poll.id })),
    onSuccess: () => {
      say(PLANS_ANSWERS, "poll.reopened");
    },
    onError,
  });
  const remind = useMutation({
    mutationFn: () => pollClient().remindPollParticipants({ pollId: poll.id }),
    onSuccess: (response) =>
      say(PLANS_ANSWERS, response.remindedCount > 0 ? "poll.reminded" : "poll.remindedNone", {
        count: response.remindedCount,
      }),
    onError,
  });
  const invite = useMutation({
    mutationFn: (userIds: string[]) =>
      answered(pollClient().inviteToPoll({ pollId: poll.id, userIds })),
    onSuccess: (response) => {
      setInviting(false);
      say(PLANS_ANSWERS, response.invitedCount > 0 ? "people.invited" : "people.invitedNone", {
        count: response.invitedCount,
      });
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (userId: string) =>
      answered(pollClient().removePollParticipant({ pollId: poll.id, userId })),
    onSuccess: () => {
      say(PLANS_ANSWERS, "people.removed");
    },
    onError,
  });
  const leave = useMutation({
    mutationFn: () => pollClient().leavePoll({ pollId: poll.id }),
    onSuccess: () => {
      say(PLANS_ANSWERS, "poll.left");
      gone();
    },
    onError,
  });
  const destroy = useMutation({
    mutationFn: () => pollClient().deletePoll({ pollId: poll.id }),
    onSuccess: () => {
      say(PLANS_ANSWERS, "poll.deleted");
      gone();
    },
    onError,
  });

  const copyLink = async () => {
    await copyAndSay(link, "plans:poll.linkCopied");
  };
  const actions: MenuAction[] = [
    { label: t("poll.menu.copyLink"), icon: <Link2 />, onSelect: () => void copyLink() },
    { label: t("poll.menu.share"), icon: <Send />, onSelect: () => setSharing(true) },
    ...(poll.mine
      ? [
          ...(poll.status === plans.PollStatus.OPEN
            ? [
                {
                  label: t("poll.menu.invite"),
                  icon: <UserPlus />,
                  onSelect: () => setInviting(true),
                },
                {
                  label: t("poll.menu.remind"),
                  icon: <BellRing />,
                  onSelect: () => remind.mutate(),
                },
                { label: t("poll.menu.edit"), icon: <Pencil />, onSelect: () => setEditing(true) },
                { label: t("poll.menu.close"), icon: <Lock />, onSelect: () => close.mutate() },
              ]
            : []),
          ...(poll.status === plans.PollStatus.CLOSED
            ? [
                {
                  label: t("poll.menu.reopen"),
                  icon: <LockOpen />,
                  onSelect: () => reopen.mutate(),
                },
              ]
            : []),
          {
            label: t("poll.menu.delete"),
            icon: <Trash2 />,
            danger: true,
            onSelect: () => setConfirming({ kind: "delete" }),
          },
        ]
      : [
          {
            label: t("poll.menu.leave"),
            icon: <DoorOpen />,
            danger: true,
            onSelect: () => setConfirming({ kind: "leave" }),
          },
        ]),
  ];

  const best = poll.slots.find((slot) => slot.id === poll.bestSlotId);
  const final = poll.slots.find((slot) => slot.id === poll.finalSlotId);
  /** What the box of the best day is as tall as, while no day is. */
  const standing = best ?? poll.slots[0];

  return (
    <Page
      title={poll.title}
      back="/plans"
      wide
      actions={
        <Menu
          title={poll.title}
          actions={actions}
          trigger={
            <Button variant="ghost" size="icon" aria-label={t("poll.menu.label")}>
              <MoreHorizontal className="size-6" />
            </Button>
          }
        />
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="flex flex-col gap-6">
          <Card>
            <div className="flex items-start gap-3">
              <IconTile tint="bg-sky" size="3xl" aria-hidden>
                🗳️
              </IconTile>
              <div className="min-w-0 flex-1">
                <Heading level={1}>{poll.title}</Heading>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <PollStatusChip poll={poll} />
                  <span className="text-sm font-bold text-ink-soft" data-testid="poll-answered">
                    {t("poll.answered", {
                      answered: poll.answeredCount,
                      total: poll.participantCount,
                    })}
                  </span>
                </div>
              </div>
            </div>
            {poll.description && (
              <p className="mt-3 leading-relaxed break-words whitespace-pre-wrap">
                {poll.description}
              </p>
            )}
            <TextLinkCard text={poll.description} preview={poll.linkPreview} className="mt-2" />
            <p className="mt-3 flex items-center gap-2 text-sm font-bold text-ink-faint">
              <Avatar user={poll.creator} size="xs" />
              {t("poll.by", { name: nameOf({ user: poll.creator }) })}
            </p>
            {deadline && !finalized && (
              <p className="mt-1 text-sm font-bold text-ink-soft">
                ⏰{" "}
                {t("poll.deadline", {
                  time: deadlineText(deadline, i18n.language, planTimeZone()),
                })}
              </p>
            )}

            {final ? (
              <div
                className="mt-4 rounded-2xl border-[2.5px] border-ink bg-lime p-4 text-[#17122b]"
                data-testid="poll-final"
              >
                <p className="text-sm font-black">🎉 {t("poll.finalTitle")}</p>
                <p className="text-xl font-black">
                  {slotText(final, i18n.language, planTimeZone())}
                </p>
                {poll.planId && (
                  <Link
                    to="/plans/$planId"
                    params={{ planId: poll.planId }}
                    className="pressable sticker-sm mt-3 inline-flex h-10 items-center rounded-full bg-surface px-4 text-sm font-black text-ink"
                  >
                    {t("poll.openPlan")}
                  </Link>
                )}
              </div>
            ) : (
              standing && (
                // As tall before the first answer as after it: one that comes in moves nothing.
                <div
                  className={cn(
                    "relative mt-4 rounded-2xl border-[2.5px] p-4",
                    best ? "border-ink bg-sun text-[#17122b]" : "border-transparent bg-surface-2",
                  )}
                  data-testid={best && "poll-best"}
                >
                  <div className={cn(!best && "invisible")}>
                    <p className="flex items-center gap-1 text-sm font-black">
                      <Crown className="size-4" />
                      {t("poll.bestTitle")}
                    </p>
                    <p className="text-xl font-black">
                      {slotText(standing, i18n.language, planTimeZone())}
                    </p>
                    <p className="text-sm font-bold">
                      ○{standing.yesCount} △{standing.maybeCount} ×{standing.noCount}
                    </p>
                  </div>
                  {!best && (
                    <p className="absolute inset-0 grid place-content-center px-4 text-center text-sm font-bold text-ink-soft">
                      {t("poll.noAnswersYet")}
                    </p>
                  )}
                </div>
              )
            )}

            {poll.mine && !finalized && (
              <Button
                variant="lime"
                block
                className="mt-4"
                icon={<PartyPopper className="size-5" />}
                disabled={poll.answeredCount === 0}
                onClick={() => setFinalizing(true)}
              >
                {t("poll.finalize")}
              </Button>
            )}
            {poll.openToFriends && !finalized && (
              <Button
                variant="secondary"
                block
                className="mt-3"
                icon={<Link2 className="size-4" />}
                onClick={() => void copyLink()}
              >
                {t("poll.menu.copyLink")}
              </Button>
            )}
          </Card>

          <AnswerPanel key={poll.id} poll={poll} open={open} />
        </div>

        <div className="flex flex-col gap-6">
          <ResultsGrid poll={poll} />
          <section>
            <Heading level={3} oneLine className="mb-2 px-1">
              {t("poll.people", { count: poll.participants.length })}
            </Heading>
            <ul className="rounded-card bg-surface p-1.5">
              {poll.participants.map((participant) => (
                <li key={participant.user?.id}>
                  <UserRow
                    user={participant.user}
                    size="sm"
                    hideHandle
                    className="px-2 py-1.5"
                    note={
                      <span className="text-sm break-words text-ink-soft">
                        {participant.comment
                          ? quoted(i18n.language, participant.comment)
                          : participant.answers.length > 0
                            ? t("poll.didAnswer")
                            : t("poll.notAnswered")}
                      </span>
                    }
                  >
                    {poll.mine && participant.user?.id !== myId && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={t("people.removeFrom", {
                          name: nameOf({ user: participant.user }),
                        })}
                        onClick={() => setConfirming({ kind: "remove", participant })}
                      >
                        <UserMinus className="size-4" />
                      </Button>
                    )}
                  </UserRow>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <FinalizeDialog poll={poll} open={finalizing} onOpenChange={setFinalizing} />
      <EditPollDialog poll={poll} open={editing} onOpenChange={setEditing} />
      <PeoplePickerDialog
        open={inviting}
        onOpenChange={setInviting}
        title={t("poll.inviteTitle")}
        taken={poll.participants.map((participant) => participant.user?.id ?? "")}
        confirmLabel={t("people.inviteConfirm")}
        loading={invite.isPending}
        onConfirm={(users) => invite.mutate(users.map((user) => user.id))}
      />
      <ShareToChat
        open={sharing}
        onOpenChange={setSharing}
        share={{ url: link }}
        title={poll.title}
      />
      <ConfirmDialog
        open={Boolean(confirming)}
        onOpenChange={(isOpen) => !isOpen && setConfirming(undefined)}
        title={
          confirming?.kind === "remove"
            ? t("people.removeTitle", { name: nameOf({ user: confirming.participant.user }) })
            : confirming?.kind === "delete"
              ? t("poll.deleteTitle")
              : t("poll.leaveTitle")
        }
        description={
          confirming?.kind === "delete"
            ? t("poll.deleteBody")
            : confirming?.kind === "leave"
              ? t("poll.leaveBody")
              : t("poll.removeBody")
        }
        confirmLabel={
          confirming?.kind === "delete"
            ? t("poll.menu.delete")
            : confirming?.kind === "leave"
              ? t("poll.menu.leave")
              : t("people.remove")
        }
        danger
        send={async () => {
          if (confirming?.kind === "delete") return destroy.mutateAsync();
          if (confirming?.kind === "leave") return leave.mutateAsync();
          if (confirming?.kind === "remove")
            return remove.mutateAsync(confirming.participant.user?.id ?? "");
        }}
      />
    </Page>
  );
}

/**
 * The caller's own answers: one row per candidate with ○ △ × as buttons a
 * thumb can hit, a comment, and one button that sends them all.
 */
function AnswerPanel({ poll, open }: { poll: plans.Poll; open: boolean }) {
  const { t, i18n } = useTranslation("plans");
  const me = useMe();
  const queryClient = useQueryClient();
  const mine = poll.participants.find((participant) => participant.user?.id === me?.user?.id);
  const saved: Record<string, plans.PollAnswer> = Object.fromEntries(
    poll.slots
      .filter((slot) => slot.myAnswer !== plans.PollAnswer.UNSPECIFIED)
      .map((slot) => [slot.id, slot.myAnswer]),
  );
  const form = useAppForm({
    defaultValues: { answers: saved, comment: mine?.comment ?? "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await answerPoll(
          queryClient,
          poll,
          pollClient().answerPoll({
            pollId: poll.id,
            // A candidate removed meanwhile is not answered.
            answers: poll.slots.flatMap((slot) =>
              value.answers[slot.id] ? [{ slotId: slot.id, answer: value.answers[slot.id]! }] : [],
            ),
            comment: value.comment.trim(),
          }),
        );
        // From here on it follows what is stored again.
        formApi.reset(value, { keepDefaultValues: true });
        say(PLANS_ANSWERS, "poll.answerSaved");
      } catch (error) {
        showRefusal(formApi, error, POLL_ANSWER_FIELD_OF_REASON, "plans");
      }
    },
  });
  const answers = useStore(form.store, (state) => state.values.answers);
  const changed = useStore(form.store, (state) => state.isTouched);
  useUnsavedForm(useStore(form.store, (state) => state.isTouched && !state.isDefaultValue));

  const pick = (slotId: string, answer: plans.PollAnswer | undefined) => {
    const next = { ...answers };
    if (answer === undefined) delete next[slotId];
    else next[slotId] = answer;
    form.setFieldValue("answers", next);
  };
  const answeredAll = poll.slots.every((slot) => answers[slot.id]);

  return (
    <section>
      <Heading
        level={3}
        oneLine
        className="mb-2 px-1"
        action={
          open && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                form.setFieldValue(
                  "answers",
                  Object.fromEntries(poll.slots.map((slot) => [slot.id, plans.PollAnswer.YES])),
                )
              }
            >
              {t("poll.allYes")}
            </Button>
          )
        }
      >
        {t("poll.yourAnswers")}
      </Heading>
      <ul className="flex flex-col gap-2">
        {poll.slots.map((slot) => {
          const label = slotLabel(slot, i18n.language, planTimeZone());
          const isBest = slot.id === (poll.finalSlotId || poll.bestSlotId);
          return (
            // Drawn by hand: a day with its three answers.
            <li
              key={slot.id}
              className={cn(
                "flex items-center gap-2 rounded-card border-[2.5px] p-2.5 pl-3.5",
                isBest ? "sticker bg-sun/25" : "border-transparent bg-surface",
              )}
              data-testid="poll-slot"
              data-best={isBest || undefined}
            >
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 font-black">
                  {isBest && (
                    <Crown
                      className="size-4 shrink-0 text-coral"
                      aria-label={t("poll.bestTitle")}
                    />
                  )}
                  <span className="min-w-0">{label.day}</span>
                </p>
                {label.time && <p className="text-sm font-bold text-ink-soft">{label.time}</p>}
                <p className="text-xs font-bold text-ink-faint">
                  ○{slot.yesCount} △{slot.maybeCount} ×{slot.noCount}
                </p>
              </div>
              <ChoiceGroup
                toggle
                label={slotText(slot, i18n.language, planTimeZone())}
                value={answers[slot.id]}
                onChange={(answer) => pick(slot.id, answer)}
                disabled={!open}
                className="flex shrink-0 gap-1.5"
              >
                {ANSWERS.map((choice) => (
                  <Choice
                    key={choice.key}
                    value={choice.answer}
                    aria-label={t(`poll.answer.${choice.key}`)}
                    className={(checked) =>
                      cn(
                        "grid size-12 place-items-center rounded-2xl border-[2.5px] text-2xl leading-none font-black transition-colors data-[disabled]:opacity-60",
                        checked
                          ? cn("border-ink shadow-pop-sm", choice.tone)
                          : "border-line bg-surface text-ink-faint",
                      )
                    }
                  >
                    {ANSWER_MARK[choice.answer]}
                  </Choice>
                ))}
              </ChoiceGroup>
            </li>
          );
        })}
      </ul>
      {open ? (
        <form.AppForm>
          <form.Form className="mt-3 flex flex-col gap-3">
            <form.AppField name="comment" validators={{ onChange: answerCommentRule }}>
              {(field) => (
                <field.TextField
                  namespace="plans"
                  aria-label={t("poll.comment")}
                  placeholder={t("poll.commentPlaceholder")}
                  maxLength={ANSWER_COMMENT_MAX}
                />
              )}
            </form.AppField>
            <form.SubmitButton size="lg" block disabled={!changed && poll.answeredByMe}>
              {poll.answeredByMe ? t("poll.updateAnswer") : t("poll.sendAnswer")}
            </form.SubmitButton>
            {!answeredAll && changed && (
              <p className="px-1 text-xs font-bold text-ink-faint">{t("poll.partial")}</p>
            )}
          </form.Form>
        </form.AppForm>
      ) : (
        <p className="mt-3 px-1 text-sm font-bold text-ink-soft">
          {poll.status === plans.PollStatus.FINALIZED
            ? t("poll.finalizedHint")
            : t("poll.closedHint")}
        </p>
      )}
    </section>
  );
}

/** Everyone's answers as the classic table: a row per candidate, a column per person. */
function ResultsGrid({ poll }: { poll: plans.Poll }) {
  const { t, i18n } = useTranslation("plans");
  const answered = poll.participants.filter((participant) => participant.answers.length > 0);
  const topSlot = poll.finalSlotId || poll.bestSlotId;
  return (
    <section>
      <Heading level={3} oneLine className="mb-2 px-1">
        {t("poll.everyone")}
      </Heading>
      {answered.length === 0 ? (
        <p className="rounded-card border-2 border-dashed border-line px-4 py-6 text-center text-sm font-bold text-ink-soft">
          {t("poll.gridEmpty")}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-card bg-surface">
          <table
            className="w-full border-separate border-spacing-0 text-center text-sm"
            data-testid="poll-grid"
          >
            <thead>
              <tr>
                <th
                  scope="col"
                  className="sticky left-0 z-10 min-w-32 bg-surface px-3 py-2 text-left text-xs font-black text-ink-faint"
                >
                  {t("poll.gridSlot")}
                </th>
                <th
                  scope="col"
                  className="px-2 py-2 text-xs font-black whitespace-nowrap text-ink-faint"
                >
                  ○ △ ×
                </th>
                {answered.map((participant) => (
                  <th key={participant.user?.id} scope="col" className="min-w-14 px-1.5 py-2">
                    <span className="flex flex-col items-center gap-0.5">
                      <Avatar user={participant.user} size="xs" />
                      <span className="max-w-14 truncate text-[11px] font-bold">
                        <UserName user={participant.user} link={false} />
                      </span>
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {poll.slots.map((slot) => {
                const label = slotLabel(slot, i18n.language, planTimeZone());
                const top = slot.id === topSlot;
                return (
                  <tr
                    key={slot.id}
                    className={cn(top && "[&>*]:bg-sun/25")}
                    data-best={top || undefined}
                  >
                    <th
                      scope="row"
                      className={cn(
                        "sticky left-0 z-10 border-t-2 border-line px-3 py-2 text-left font-bold",
                        top
                          ? "bg-[color-mix(in_srgb,var(--sun)_25%,var(--surface))]!"
                          : "bg-surface",
                      )}
                    >
                      <span className="flex items-center gap-1 whitespace-nowrap">
                        {top && (
                          <Crown
                            className="size-3.5 shrink-0 text-coral"
                            aria-label={t("poll.bestTitle")}
                          />
                        )}
                        {label.day}
                      </span>
                      {label.time && (
                        <span className="block text-xs whitespace-nowrap text-ink-soft">
                          {label.time}
                        </span>
                      )}
                    </th>
                    <td className="border-t-2 border-line px-2 py-2 text-xs font-black whitespace-nowrap">
                      {slot.yesCount} {slot.maybeCount} {slot.noCount}
                    </td>
                    {answered.map((participant) => {
                      const answer =
                        participant.answers.find((given) => given.slotId === slot.id)?.answer ??
                        plans.PollAnswer.UNSPECIFIED;
                      return (
                        <td
                          key={participant.user?.id}
                          className="border-t-2 border-line px-1.5 py-2"
                        >
                          <span
                            role="img"
                            className={cn(
                              "mx-auto grid size-8 place-items-center rounded-xl text-lg leading-none font-black",
                              answer === plans.PollAnswer.YES && "bg-lime text-[#17122b]",
                              answer === plans.PollAnswer.MAYBE && "bg-sun text-[#17122b]",
                              answer === plans.PollAnswer.NO && "bg-pink text-[#17122b]",
                              answer === plans.PollAnswer.UNSPECIFIED && "text-ink-faint",
                            )}
                            aria-label={
                              answer === plans.PollAnswer.UNSPECIFIED
                                ? t("poll.answer.none")
                                : t(
                                    `poll.answer.${answer === plans.PollAnswer.YES ? "yes" : answer === plans.PollAnswer.MAYBE ? "maybe" : "no"}`,
                                  )
                            }
                          >
                            {ANSWER_MARK[answer] ?? "–"}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/** Picks the day and turns the poll into a plan: the creator hosts, everyone who said ○ or △ is invited. */
function FinalizeDialog({
  poll,
  open,
  onOpenChange,
}: {
  poll: plans.Poll;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t, i18n } = useTranslation("plans");
  const navigate = useNavigate();
  const leaveForms = useLeaveForms();
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: { slotId: "", emoji: "", place: "" },
    onSubmit: async ({ value, formApi }) => {
      const place = value.place.trim();
      try {
        const { plan } = await answerPoll(
          queryClient,
          poll,
          pollClient().finalizePoll({
            pollId: poll.id,
            slotId: value.slotId || poll.bestSlotId,
            emoji: value.emoji,
            place: place ? { name: place } : undefined,
            description: "",
          }),
        );
        // The plan it became is new: nothing reads it yet.
        rememberPlan(queryClient, plan);
        onOpenChange(false);
        say(PLANS_ANSWERS, "poll.finalized");
        if (plan)
          void leaveForms(() => navigate({ to: "/plans/$planId", params: { planId: plan.id } }));
      } catch (error) {
        showRefusal(formApi, error, POLL_FINALIZE_FIELD_OF_REASON, "plans");
      }
    },
  });
  const { slotId, emoji } = useStore(form.store, (state) => state.values);
  const chosen = slotId || poll.bestSlotId;

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("poll.finalizeTitle")}
        description={t("poll.finalizeLead")}
        cancelLabel={false}
        submitLabel={t("poll.finalizeConfirm")}
        submitProps={{ disabled: !chosen }}
      >
        <ChoiceGroup
          label={t("poll.finalizeSlot")}
          value={chosen || undefined}
          onChange={(slot) => form.setFieldValue("slotId", slot)}
          className="flex flex-col gap-1.5"
        >
          {poll.slots.map((slot) => (
            <Choice
              key={slot.id}
              value={slot.id}
              className={(checked) =>
                cn(
                  "flex items-center gap-2 rounded-2xl border-[2.5px] px-3 py-2.5 text-left",
                  checked ? "border-ink bg-lime text-[#17122b]" : "border-line bg-surface",
                )
              }
            >
              <span className="min-w-0 flex-1 font-black">
                {slot.id === poll.bestSlotId && "👑 "}
                {slotText(slot, i18n.language, planTimeZone())}
              </span>
              <span className="shrink-0 text-sm font-bold">
                ○{slot.yesCount} △{slot.maybeCount} ×{slot.noCount}
              </span>
            </Choice>
          ))}
        </ChoiceGroup>
        <FieldRow className="flex items-end gap-3">
          <EmojiPicker
            onPick={(picked) => form.setFieldValue("emoji", picked)}
            trigger={
              <button
                type="button"
                aria-label={t("plan.form.emoji")}
                className="pressable sticker grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-2xl"
              >
                {emoji || "📅"}
              </button>
            }
          />
          <form.AppField name="place" validators={{ onChange: placeNameRule }}>
            {(field) => (
              <field.TextField
                className="min-w-0 flex-1"
                namespace="plans"
                label={t("plan.form.place")}
                placeholder={t("plan.form.placePlaceholder")}
                maxLength={PLACE_NAME_MAX}
              />
            )}
          </form.AppField>
        </FieldRow>
      </FormDialog>
    </form.AppForm>
  );
}

/** The creator's changes to an open poll: texts, deadline, the link, and the candidates. */
function EditPollDialog({
  poll,
  open,
  onOpenChange,
}: {
  poll: plans.Poll;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t, i18n } = useTranslation("plans");
  const queryClient = useQueryClient();
  const deadlineInput = () => {
    const date = toDate(poll.deadline);
    return date ? toDateTimeInput(date) : "";
  };
  // New whole days can be added here; candidates with a time keep the times they were created with.
  const dayPoll = poll.slots.every((slot) => slot.start.case === "date");
  const form = useAppForm({
    defaultValues: {
      title: poll.title,
      description: poll.description,
      openToFriends: poll.openToFriends,
      deadline: deadlineInput(),
      addDays: [] as string[],
      removeIds: [] as string[],
    },
    onSubmit: async ({ value, formApi }) => {
      // The deadline field is read on the account's clock.
      const deadline = value.deadline ? fromDateTimeInput(value.deadline) : null;
      try {
        await answerPoll(
          queryClient,
          poll,
          pollClient().updatePoll({
            pollId: poll.id,
            title: value.title.trim(),
            description: value.description.trim(),
            openToFriends: value.openToFriends,
            deadline: deadline ? fromDate(deadline) : undefined,
            clearDeadline: !value.deadline,
            addSlots: buildSlots(value.addDays, null, planTimeZone()),
            removeSlotIds: value.removeIds,
          }),
        );
        say(PLANS_ANSWERS, "poll.saved");
        if (savedWhole(formApi, value)) return onOpenChange(false);
        // The candidates that were added and taken out are the poll's own by now.
        const since = (now: string[], sent: string[]) => now.filter((each) => !sent.includes(each));
        formApi.setFieldValue("addDays", (now) => since(now, value.addDays));
        formApi.setFieldValue("removeIds", (now) => since(now, value.removeIds));
      } catch (error) {
        showRefusal(formApi, error, POLL_EDIT_FIELD_OF_REASON, "plans");
      }
    },
  });
  const { addDays, removeIds } = useStore(form.store, (state) => state.values);
  const setRemoveIds = (ids: string[]) => form.setFieldValue("removeIds", ids);
  const remaining = poll.slots.length - removeIds.length + addDays.length;

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("poll.editTitle")}
        cancelLabel={false}
        submitLabel={t("plan.save")}
        submitProps={{ disabled: remaining < 1 }}
      >
        <form.AppField name="title" validators={{ onChange: pollTitleRule }}>
          {(field) => (
            <field.TextField
              namespace="plans"
              label={t("poll.form.title")}
              maxLength={POLL_TITLE_MAX}
            />
          )}
        </form.AppField>
        <form.AppField name="description" validators={{ onChange: pollDescriptionRule }}>
          {(field) => (
            <field.TextArea
              namespace="plans"
              label={t("poll.form.description")}
              maxLength={POLL_DESCRIPTION_MAX}
            />
          )}
        </form.AppField>
        <form.AppField
          name="deadline"
          validators={{
            onChange: ({ value }) =>
              reasonOf(
                pollDeadlineRule(Date.now()),
                value ? fromDateTimeInput(value)?.getTime() : undefined,
              ),
          }}
        >
          {(field) => (
            <field.TextField
              type="datetime-local"
              namespace="plans"
              label={t("poll.form.deadline")}
              hint={t("poll.form.deadlineHint")}
            />
          )}
        </form.AppField>
        <form.AppField name="openToFriends">
          {(field) => (
            <field.Control>
              {(checked: boolean, change) => (
                <SwitchRow
                  label={t("poll.form.openToFriends")}
                  hint={t("poll.form.openToFriendsHint")}
                  checked={checked}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
        <div className="flex flex-col gap-2">
          <p className="px-1 text-sm font-bold text-ink-soft">{t("poll.editSlots")}</p>
          <ul className="flex flex-col gap-1">
            {poll.slots.map((slot) => {
              const removed = removeIds.includes(slot.id);
              return (
                <li
                  key={slot.id}
                  className="flex items-center gap-2 rounded-2xl bg-surface-2 px-3 py-1.5"
                >
                  <span
                    className={cn(
                      "min-w-0 flex-1 font-bold",
                      removed && "text-ink-faint line-through",
                    )}
                  >
                    {slotText(slot, i18n.language, planTimeZone())}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setRemoveIds(
                        removed
                          ? removeIds.filter((id) => id !== slot.id)
                          : [...removeIds, slot.id],
                      )
                    }
                  >
                    {removed ? t("poll.keepSlot") : t("poll.removeSlot")}
                  </Button>
                </li>
              );
            })}
          </ul>
          <p
            className={cn(
              "px-1 text-xs font-bold text-danger",
              removeIds.length === 0 && "invisible",
            )}
          >
            {t("poll.removeSlotHint")}
          </p>
          {dayPoll && (
            <div className="rounded-card border-2 border-line p-2">
              <p className="px-1 pb-1 text-sm font-bold text-ink-soft">{t("poll.addSlots")}</p>
              <DatePicker
                value={addDays}
                onChange={(days) => form.setFieldValue("addDays", days)}
                taken={poll.slots.map((slot) => slotDay(slot, planTimeZone()))}
              />
            </div>
          )}
        </div>
      </FormDialog>
    </form.AppForm>
  );
}
