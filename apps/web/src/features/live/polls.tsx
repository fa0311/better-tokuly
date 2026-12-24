import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type live, toMillis } from "@tokuly/api";
import {
  checkPoll,
  POLL_DURATION_DEFAULT,
  POLL_DURATIONS,
  POLL_RULES,
  type PollProblem,
  pollShares,
  storePoll,
} from "@tokuly/core/live";
import { BarChart3, Check, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { EmojiText } from "#/features/emoji";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { pollClient } from "./api";
import { formatCount, useNow } from "./parts";
import { clock } from "./player/live-player";

/**
 * A poll in a stream: tap an option to cast the one vote, then watch the
 * bars move as the votes of everyone come in. The streamer and moderators
 * can close it early.
 */
export function PollCard({
  poll,
  canVote,
  canManage,
  className,
}: {
  poll: live.Poll;
  canVote: boolean;
  canManage: boolean;
  className?: string;
}) {
  const { t, i18n } = useTranslation("live");
  const queryClient = useQueryClient();
  const now = useNow();
  const closed = poll.endedAt !== undefined;
  const left = poll.endsAt ? Math.max(0, Math.ceil((toMillis(poll.endsAt) - now) / 1000)) : 0;
  const shares = pollShares(poll);
  const voted = poll.viewerChoice > 0;
  const showResults = voted || closed || !canVote;
  const leading = Math.max(...poll.options.map((option) => Number(option.voteCount)));

  const vote = useMutation({
    mutationFn: (option: number) => pollClient().votePoll({ pollId: poll.id, option }),
    onSuccess: (response) => storePoll(queryClient, response.poll),
    onError: (error) => toast.error(errorMessage(error, { namespace: "live" })),
  });
  const end = useMutation({
    mutationFn: () => pollClient().endPoll({ pollId: poll.id }),
    onSuccess: (response) => storePoll(queryClient, response.poll),
    onError: (error) => toast.error(errorMessage(error, { namespace: "live" })),
  });

  return (
    <section
      className={cn("sticker-sm rounded-2xl bg-surface p-3", className)}
      aria-label={t("poll.title")}
      data-testid="poll-card"
    >
      <div className="flex items-start gap-2">
        <BarChart3 className="mt-0.5 size-4 shrink-0 text-brand" />
        <h3 className="min-w-0 flex-1 text-sm leading-snug font-black">
          <EmojiText text={poll.question} />
        </h3>
        <span className="shrink-0 text-xs font-bold text-ink-soft tabular-nums">
          {closed ? t("poll.closed") : t("poll.left", { clock: clock(left) })}
        </span>
      </div>
      <ul className="mt-2 flex flex-col gap-1.5">
        {poll.options.map((option, index) => {
          const choice = index + 1;
          const mine = poll.viewerChoice === choice;
          const wins = closed && leading > 0 && Number(option.voteCount) === leading;
          const body = (
            <>
              <span
                className={cn(
                  "absolute inset-y-0 left-0 rounded-xl transition-[width] duration-500 ease-out",
                  mine || wins ? "bg-lime" : "bg-brand-soft",
                )}
                style={{ width: showResults ? `${shares[index]}%` : "0%" }}
                aria-hidden
              />
              <span className="relative flex min-w-0 flex-1 items-center gap-1.5">
                {mine && <Check className="size-4 shrink-0" aria-label={t("poll.yourVote")} />}
                <span className="truncate">
                  <EmojiText text={option.text} />
                </span>
              </span>
              {showResults && (
                <span className="relative shrink-0 tabular-nums" data-testid="poll-share">
                  {shares[index]}%
                </span>
              )}
            </>
          );
          const classes =
            "relative flex h-10 w-full items-center gap-2 overflow-hidden rounded-xl border-2 border-line px-3 text-left text-sm font-bold";
          return (
            <li key={index}>
              {canVote && !voted && !closed ? (
                <button
                  type="button"
                  disabled={vote.isPending}
                  onClick={() => vote.mutate(choice)}
                  className={cn(classes, "hover:border-brand")}
                >
                  {body}
                </button>
              ) : (
                <div className={classes}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-ink-faint" data-testid="poll-votes">
          {t("poll.votes", { formatted: formatCount(poll.totalVotes, i18n.language) })}
        </span>
        {canManage && !closed && (
          <Button variant="ghost" size="sm" loading={end.isPending} onClick={() => end.mutate()}>
            {t("poll.end")}
          </Button>
        )}
      </div>
    </section>
  );
}

/** Opens a poll: a question, two to five options, how long it runs. */
export function CreatePollDialog({
  streamId,
  open,
  onOpenChange,
}: {
  streamId: string;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const problem = (kind: PollProblem | undefined, max: number) =>
    kind === "tooLong" ? t("poll.tooLong", { max }) : kind ? t(`poll.${kind}`) : undefined;
  const form = useAppForm({
    defaultValues: { question: "", options: ["", ""], duration: POLL_DURATION_DEFAULT as number },
    onSubmit: async ({ value, formApi }) => {
      const { question, options } = checkPoll(value.question, value.options);
      try {
        const { poll } = await pollClient().createPoll({
          streamId,
          question,
          options,
          durationSeconds: value.duration,
        });
        storePoll(queryClient, poll);
        toast.success(t("poll.created"));
        onOpenChange(false);
      } catch (error) {
        showRefusal(formApi, error, {}, "live");
      }
    },
  });
  const { question, options, duration } = useStore(form.store, (state) => state.values);
  // The server's rules (graphemes, repeated options). A question and two options make a poll.
  const check = checkPoll(question, options);
  const complete =
    question.trim() !== "" &&
    options.filter((option) => option.trim() !== "").length >= POLL_RULES.minOptions;
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("poll.createTitle")}
        description={t("poll.createLead")}
        cancelLabel={false}
        submitLabel={t("poll.start")}
        submitProps={{ disabled: !complete || !check.ready }}
        formClassName="flex flex-col gap-3"
      >
        <form.AppField
          name="question"
          validators={{
            onChange: ({ value }) =>
              problem(checkPoll(value, []).questionProblem, POLL_RULES.maxQuestion),
          }}
        >
          {(field) => <field.TextField live label={t("poll.question")} />}
        </form.AppField>
        {options.map((_, index) => (
          <form.AppField
            key={index}
            name={`options[${index}]`}
            validators={{
              // The one of two that says the same follows the other's changes.
              onChangeListenTo: options.flatMap((_, other) =>
                other === index ? [] : [`options[${other}]` as const],
              ),
              onChange: ({ fieldApi }) =>
                problem(
                  checkPoll("", fieldApi.form.state.values.options).optionProblems[index],
                  POLL_RULES.maxOption,
                ),
            }}
          >
            {(field) => (
              <field.TextField
                live
                label={t("poll.option", { number: index + 1 })}
                trailing={
                  options.length > 2 && (
                    <button
                      type="button"
                      aria-label={t("poll.removeOption", { number: index + 1 })}
                      onClick={() => void form.removeFieldValue("options", index)}
                      className="grid size-9 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
                    >
                      <X className="size-4" />
                    </button>
                  )
                }
              />
            )}
          </form.AppField>
        ))}
        {options.length < POLL_RULES.maxOptions && (
          <Button
            variant="ghost"
            size="sm"
            className="self-start"
            icon={<Plus className="size-4" />}
            onClick={() => form.pushFieldValue("options", "")}
          >
            {t("poll.addOption")}
          </Button>
        )}
        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-2 px-1 text-sm font-bold text-ink-soft">
            {t("poll.duration")}
          </legend>
          {POLL_DURATIONS.map((seconds) => (
            <button
              key={seconds}
              type="button"
              aria-pressed={duration === seconds}
              onClick={() => form.setFieldValue("duration", seconds)}
              className={cn(
                "h-9 rounded-full border-2 px-3.5 text-sm font-black",
                duration === seconds
                  ? "border-ink bg-sun text-[#17122b]"
                  : "border-line text-ink-soft hover:text-ink",
              )}
            >
              {seconds < 60
                ? t("poll.seconds", { count: seconds })
                : t("poll.minutes", { count: seconds / 60 })}
            </button>
          ))}
        </fieldset>
      </FormDialog>
    </form.AppForm>
  );
}
