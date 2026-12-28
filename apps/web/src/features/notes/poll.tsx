import { useQueryClient } from "@tanstack/react-query";
import { type notes, toMillis } from "@tokuly/api";
import { castVote, NO_PICKS, patchNote, picksIn, pollFacts, togglePick } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { EmojiText } from "#/features/emoji";
import { RemoteEmojiText } from "#/features/federation/remote-emoji-text";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { compactAge } from "#/lib/format";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { noteClient } from "./api";
import { useClock } from "./time";

/**
 * A note's poll: the choices to vote for, or the results as bars when the
 * reader may see them. Votes are final and private (nobody sees who voted
 * for what). The poll of a post from another server is the same, with that
 * server's emoji and how old its counts are; a vote goes to its author's server.
 */
export function NotePoll({
  note,
  poll,
  disabled,
}: {
  note: notes.Note;
  poll: notes.Poll;
  disabled?: boolean;
}) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const me = useMe();
  useClock();
  const [picks, setPicks] = useState(NO_PICKS);
  const picked = picksIn(poll, picks);
  const [sending, setSending] = useState(false);
  const voted = poll.myChoices.length > 0;
  const canVote = Boolean(me?.user) && !voted && !poll.closed && !disabled;
  const total = poll.choices.reduce((sum, choice) => sum + Number(choice.votes), 0);

  const label = (choice: notes.PollChoice) =>
    note.remote ? (
      <RemoteEmojiText text={choice.text} emojis={poll.emojis} />
    ) : (
      <EmojiText text={choice.text} />
    );
  const facts = pollFacts(poll, Date.now()).map(([key, count]) => t(key, { count }));
  if (poll.countedAt)
    facts.push(t("poll.countedAt", { age: compactAge(toMillis(poll.countedAt)) }));

  const send = async (choices: number[]) => {
    setSending(true);
    const { poll: now, refused } = await castVote(noteClient(), note.id, poll, choices);
    if (now) patchNote(queryClient, note.id, (current) => ({ ...current, poll: now }));
    if (refused) toast.error(errorMessage(refused, { namespace: "notes" }));
    else say(NOTES_ANSWERS, "poll.voted");
    setSending(false);
  };

  return (
    <div data-stop-open data-testid="poll" className="flex flex-col gap-1.5">
      {poll.choices.map((choice, index) => {
        const mine = poll.myChoices.includes(index);
        const share = total > 0 ? Math.round((Number(choice.votes) / total) * 100) : 0;
        if (canVote) {
          const selected = picked.includes(index);
          return (
            <button
              key={index}
              type="button"
              disabled={sending}
              aria-pressed={poll.multiple ? selected : undefined}
              onClick={() => {
                if (!poll.multiple) void send([index]);
                else setPicks(togglePick(poll, picks, index));
              }}
              className={cn(
                "flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-left text-sm font-bold transition-colors",
                selected ? "border-ink bg-brand-soft" : "border-line hover:border-ink-faint",
              )}
            >
              {poll.multiple && (
                <span
                  className={cn(
                    "grid size-4 shrink-0 place-items-center rounded border-2 border-ink",
                    selected && "bg-lime",
                  )}
                >
                  {selected && <Check className="size-3" strokeWidth={4} />}
                </span>
              )}
              <span className="min-w-0 break-words">{label(choice)}</span>
            </button>
          );
        }
        return (
          <div
            key={index}
            className="relative overflow-hidden rounded-xl border-2 border-line px-3 py-2 text-sm font-bold"
          >
            {poll.resultsVisible && (
              <span
                aria-hidden
                className={cn("absolute inset-y-0 left-0", mine ? "bg-lime/60" : "bg-surface-3")}
                style={{ width: `${share}%` }}
              />
            )}
            <span className="relative flex items-center gap-2">
              {mine && (
                <Check className="size-4 shrink-0" strokeWidth={3} aria-label={t("poll.mine")} />
              )}
              <span className="min-w-0 flex-1 break-words">{label(choice)}</span>
              {poll.resultsVisible && <span className="tabular-nums">{share}%</span>}
            </span>
          </div>
        );
      })}
      {canVote && poll.multiple && (
        <Button
          size="sm"
          className="w-fit"
          disabled={picked.length === 0}
          loading={sending}
          onClick={() => void send(picked)}
        >
          {t("poll.vote")}
        </Button>
      )}
      <p className="text-xs text-ink-faint">
        {facts.join(" · ")}
        {canVote && (
          <span className="block">{t(note.remote ? "poll.toAuthor" : "poll.final")}</span>
        )}
      </p>
      {poll.voteUndelivered && (
        <p className="text-xs font-bold text-danger">{t("poll.undelivered")}</p>
      )}
    </div>
  );
}
