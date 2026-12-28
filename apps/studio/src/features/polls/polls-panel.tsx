import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { durationClock } from "@tokuly/core/format";
import { liveQueries, pollOfStream, storePoll } from "@tokuly/core/live";
import {
  checkPoll,
  newPoll,
  POLL_MIN_CHOICES,
  type PollDraft,
  type PollProblem,
  pollDuration,
  pollFacts,
  pollRows,
  STREAM_POLL,
} from "@tokuly/core/polls";
import { formatCount } from "@tokuly/core/video";
import { BarChart3, Plus, X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button, IconButton } from "#/components/button";
import { Dialog } from "#/components/dialog";
import { TextInput } from "#/components/fields";
import { LoadFailed } from "#/components/load-failed";
import { pollClient } from "#/lib/api";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useSecondTicks } from "#/lib/ticks";

const { StreamStatus } = live;

const fail = (error: unknown) => toast.error(errorMessage(error));

/**
 * The stream's polls: the open one with its votes as they come in (the room
 * applies the pushes), a way to start the next while none is open, and the
 * results of the ones before. What viewers see in the stream and in the
 * poll widget of OBS follows from here.
 */
export function PollsPanel({ stream }: { stream: live.Stream }) {
  const { t } = useTranslation("live");
  const streamId = stream.summary?.id ?? "";
  const [creating, setCreating] = useState(false);
  const polls = useQuery({ ...liveQueries.polls(pollClient, streamId), enabled: streamId !== "" });
  const open = stream.activePoll && !stream.activePoll.endedAt ? stream.activePoll : undefined;
  const past = (polls.data ?? []).filter((poll) => poll.id !== open?.id);
  const writable = stream.summary?.status !== StreamStatus.ENDED;
  return (
    <section className="flex flex-col gap-3 rounded-card bg-surface p-4" data-testid="polls">
      <header className="flex items-center gap-2">
        <h2 className="flex-1 font-black">{t("polls:title")}</h2>
        {writable && !open && (
          <Button size="sm" icon={<Plus />} onClick={() => setCreating(true)}>
            {t("poll.create")}
          </Button>
        )}
      </header>
      {open && <PollResult poll={open} canEnd />}
      {polls.isLoadingError && <LoadFailed query={polls} />}
      {!open && polls.data?.length === 0 && (
        <p className="text-sm text-ink-soft">{t("poll.emptyBody")}</p>
      )}
      {past.length > 0 && (
        <>
          <h3 className="mt-1 text-sm font-black text-ink-soft">{t("poll.past")}</h3>
          {past.slice(0, 5).map((poll) => (
            <PollResult key={poll.id} poll={poll} canEnd={false} />
          ))}
        </>
      )}
      <CreatePollDialog streamId={streamId} open={creating} onClose={() => setCreating(false)} />
    </section>
  );
}

/** A poll as the streamer sees it, by the shared model (`@tokuly/core/polls`) and in its words. */
function PollResult({ poll, canEnd }: { poll: live.Poll; canEnd: boolean }) {
  const { t, i18n } = useTranslation("polls");
  const queryClient = useQueryClient();
  const closed = poll.endedAt !== undefined;
  const now = useSecondTicks(!closed);
  const view = pollOfStream(poll, false);
  const formatted = (count: number) => formatCount(i18n.language, count);
  // A stream's poll runs half an hour at most: what is left is always a clock.
  const facts = pollFacts(view, now).map((fact) =>
    t(`facts.${fact.key}`, {
      count: "count" in fact ? fact.count : undefined,
      formatted: "count" in fact ? formatted(fact.count) : undefined,
      clock: "seconds" in fact ? durationClock(fact.seconds) : undefined,
    }),
  );
  const end = useMutation({
    mutationFn: () => pollClient().endPoll({ pollId: poll.id }),
    onSuccess: ({ poll: ended }) => storePoll(queryClient, ended),
    onError: fail,
  });
  return (
    <article
      className="rounded-2xl border-2 border-line p-3"
      data-testid="poll"
      data-closed={closed}
    >
      <div className="flex items-start gap-2">
        <BarChart3 className="mt-0.5 size-4 shrink-0 text-brand" />
        <h4 className="min-w-0 flex-1 text-sm leading-snug font-black">{poll.question}</h4>
      </div>
      <ul className="mt-2 flex flex-col gap-1.5">
        {pollRows(view, now).map((row, index) => {
          return (
            <li
              // Options never change once a poll is open.
              key={index}
              className="relative flex h-9 items-center gap-2 overflow-hidden rounded-xl bg-surface-2 px-3 text-sm font-bold"
            >
              <span
                className={cn(
                  "absolute inset-y-0 left-0 transition-[width] duration-500 ease-out",
                  row.won ? "bg-lime/60" : "bg-surface-3",
                )}
                style={{ width: `${row.percent}%` }}
                aria-hidden
              />
              <span className="relative min-w-0 flex-1 truncate">{row.text}</span>
              <span className="relative shrink-0 tabular-nums" data-testid="poll-share">
                {t("card.result", { percent: row.percent, votes: formatted(row.votes) })}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-xs text-ink-soft tabular-nums" data-testid="poll-facts">
          {facts.join(" · ")}
        </span>
        {canEnd && !closed && (
          <Button
            variant="secondary"
            size="sm"
            loading={end.isPending}
            onClick={() => end.mutate()}
          >
            {t("card.end")}
          </Button>
        )}
      </div>
    </article>
  );
}

/** Opens a poll: a question, two to five options, how long it runs. */
function CreatePollDialog({
  streamId,
  open,
  onClose,
}: {
  streamId: string;
  open: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const [poll, setPoll] = useState(() => newPoll(STREAM_POLL));
  const { question, choices } = poll;
  const set = (change: Partial<PollDraft>) => setPoll({ ...poll, ...change });
  // The server's rules, checked as the streamer types (graphemes, repeated options).
  const check = checkPoll(poll, STREAM_POLL);
  const problem = (kind: PollProblem | undefined, max: number) =>
    kind && t(`polls:editor.${kind}`, { max });
  const create = useMutation({
    mutationFn: () =>
      pollClient().createPoll({
        streamId,
        question: check.question,
        options: check.choices,
        durationSeconds: poll.seconds,
      }),
    onSuccess: ({ poll: started }) => {
      storePoll(queryClient, started);
      toast.success(t("poll.created"));
      setPoll(newPoll(STREAM_POLL));
      onClose();
    },
    onError: fail,
  });
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t("poll.createTitle")}
      description={t("poll.createLead")}
      footer={
        <Button loading={create.isPending} disabled={!check.ready} onClick={() => create.mutate()}>
          {t("poll.start")}
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        <TextInput
          label={t("polls:editor.question")}
          value={question}
          error={problem(check.questionProblem, STREAM_POLL.question?.max ?? 0)}
          onChange={(event) => set({ question: event.target.value })}
        />
        {choices.map((choice, index) => (
          // Aligned to the top: a message under a field must not move the remove button.
          <div key={index} className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <TextInput
                label={t("polls:editor.choice", { index: index + 1 })}
                value={choice}
                error={problem(check.choiceProblems[index], STREAM_POLL.choiceMax)}
                onChange={(event) =>
                  set({
                    choices: choices.map((each, at) => (at === index ? event.target.value : each)),
                  })
                }
              />
            </div>
            {choices.length > POLL_MIN_CHOICES && (
              <IconButton
                label={t("polls:editor.removeChoice", { index: index + 1 })}
                // The label's line and gap above the input, then centred on it.
                className="mt-8"
                onClick={() => set({ choices: choices.filter((_, at) => at !== index) })}
              >
                <X />
              </IconButton>
            )}
          </div>
        ))}
        {choices.length < STREAM_POLL.maxChoices && (
          <Button
            variant="ghost"
            size="sm"
            className="self-start"
            icon={<Plus />}
            onClick={() => set({ choices: [...choices, ""] })}
          >
            {t("polls:editor.addChoice")}
          </Button>
        )}
        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-2 text-sm font-bold">{t("polls:editor.duration")}</legend>
          {STREAM_POLL.durations.map((seconds) => (
            <button
              key={seconds}
              type="button"
              aria-pressed={poll.seconds === seconds}
              onClick={() => set({ seconds })}
              className={cn(
                "h-9 rounded-full border-2 px-3.5 text-sm font-black",
                poll.seconds === seconds
                  ? "border-ink bg-sun text-[#17122b]"
                  : "border-line text-ink-soft hover:text-ink",
              )}
            >
              {t(`polls:duration.${pollDuration(seconds).key}`, {
                count: pollDuration(seconds).count,
              })}
            </button>
          ))}
        </fieldset>
      </div>
    </Dialog>
  );
}
