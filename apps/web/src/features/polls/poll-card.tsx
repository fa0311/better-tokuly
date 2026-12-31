import { compactCount } from "@tokuly/core/engagement";
import { durationClock, formatDate } from "@tokuly/core/format";
import {
  isNewVote,
  isOver,
  POLL_ROOM,
  type PollPicks,
  type PollView,
  picksIn,
  pollFacts,
  pollRoom,
  pollRows,
  takesVote,
  tickOf,
  togglePick,
} from "@tokuly/core/polls";
import { POLLS_ANSWERS } from "@tokuly/core/polls/answers";
import { BarChart3, Check } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { EmojiText } from "#/features/emoji";
import { useAccountTimeZone } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { focusOnOpen } from "#/lib/focus";
import { say } from "#/lib/say";
import { useNowUntil } from "#/lib/use-now-until";
import { useTranslation } from "#/lib/use-translation";

/**
 * A poll, the same wherever it was asked (`docs/develop/ui.md`, "Polls"): a tap on a choice votes,
 * or ticks it where several can be chosen, and every row keeps its place while its bar moves. The
 * place says what the poll is (`@tokuly/core/polls`) and what a vote does.
 */
export function PollCard({
  poll,
  vote,
  end,
  namespace,
  heading,
  label = (text) => <EmojiText text={text} />,
  terms,
  facts = [],
  problem,
  disabled = false,
  className,
}: {
  poll: PollView;
  /** Sends the vote (no choice: takes it back) and stores what came back; left out for who may not vote. */
  vote?(choices: number[]): Promise<void>;
  /** Ends the poll: busy until what comes back is in. One that asks first gives nothing back: its question is busy. Left out for who may not. */
  end?(): unknown;
  /** Where the place words its refusals. */
  namespace: string;
  /** The question as the place draws it (with links); else the poll's own. */
  heading?: ReactNode;
  /** How the text of a choice is drawn. */
  label?(text: string): ReactNode;
  /** What to know before a vote that cannot be changed, where it is more than that. */
  terms?: string;
  /** What the place adds to the line under the poll. */
  facts?: string[];
  /** What went wrong with the vote afterwards. */
  problem?: string;
  /** It looks as it will, and takes nothing yet (its message is on its way). */
  disabled?: boolean;
  className?: string;
}) {
  const { t, i18n } = useTranslation("polls");
  const zone = useAccountTimeZone();
  const now = useNowUntil(poll.closed ? undefined : poll.endsAt, tickOf(poll, Date.now()));
  const [picks, setPicks] = useState<PollPicks>();
  const [busy, setBusy] = useState<"vote" | "retract" | "end">();
  const waits = disabled || busy !== undefined;
  const open = vote !== undefined && takesVote(poll, now);
  const picked = picksIn(poll, picks);
  const viewer = { votes: vote !== undefined, ends: end !== undefined };
  const [held, setHeld] = useState(() => pollRoom(poll, now, viewer));
  const room = pollRoom(poll, now, viewer, held);
  // Kept from one draw to the next: what goes leaves its place (`pollRoom`).
  if (POLL_ROOM.some((part) => room[part] !== held[part])) setHeld(room);
  const over = isOver(poll, now);
  const asked = heading ?? (poll.question && <EmojiText text={poll.question} />);
  const formatted = (count: number) => compactCount(count, i18n.language);

  const run = async (what: NonNullable<typeof busy>, work: () => unknown) => {
    setBusy(what);
    try {
      await work();
    } catch (error) {
      toast.error(errorMessage(error, { namespace }));
    } finally {
      setBusy(undefined);
    }
  };
  const send = (what: "vote" | "retract", choices: number[]) =>
    run(what, async () => {
      await vote?.(choices);
      setPicks(undefined);
      say(POLLS_ANSWERS, what === "vote" ? "card.voted" : "card.retracted");
    });
  /** The choice voted for with a press: it keeps the focus where the vote is final and it is a button no more. */
  const pressed = useRef<number>(undefined);
  const press = (index: number) => {
    if (waits) return;
    pressed.current = index;
    if (poll.multiple) setPicks(togglePick(poll, picks, index));
    else if (!poll.mine.includes(index)) void send("vote", [index]);
  };

  const line = pollFacts(poll, now).map((fact) => {
    switch (fact.key) {
      case "clockLeft":
        return t("facts.clockLeft", { clock: durationClock(fact.seconds) });
      case "until":
        return t("facts.until", {
          time: formatDate(i18n.language, fact.at, "dayNumericWeekdayTime", zone),
        });
      default:
        return t(`facts.${fact.key}`, {
          count: "count" in fact ? fact.count : undefined,
          formatted: "count" in fact ? formatted(fact.count) : undefined,
        });
    }
  });
  const standing = [...line, ...facts].join(" · ");
  // The longest it was: a shorter one (it ended) takes no line away.
  const [longest, setLongest] = useState(standing);
  if (standing.length > longest.length) setLongest(standing);

  return (
    <section
      data-stop-open
      data-testid="poll"
      data-closed={over}
      aria-label={t("title")}
      className={cn("rounded-2xl border-2 border-line bg-surface p-3 text-ink", className)}
    >
      {asked && (
        <div className="mb-2 flex items-start gap-2">
          <BarChart3 aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
          <div className="min-w-0 flex-1 text-sm leading-snug font-black break-words whitespace-pre-wrap">
            {asked}
          </div>
        </div>
      )}
      <ul className="flex flex-col gap-1.5">
        {pollRows(poll, now).map((row, index) => {
          const on = open ? picked.includes(index) : row.mine;
          const box = cn(
            "relative flex min-h-11 w-full items-center gap-2.5 overflow-hidden rounded-xl border-2 px-3 py-2 text-left text-sm font-bold transition-colors",
            open && on ? "border-ink" : "border-line",
          );
          const body = (
            <>
              {!poll.hidden && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-y-0 left-0 transition-[width] duration-500 ease-out",
                    row.mine || row.won ? "bg-lime/60" : "bg-surface-3",
                  )}
                  style={{ width: `${row.percent}%` }}
                />
              )}
              {vote && (
                <span
                  className={cn(
                    "relative grid size-5 shrink-0 place-items-center border-2 border-ink",
                    poll.multiple ? "rounded-md" : "rounded-full",
                    on && "bg-lime text-[#17122b]",
                    // The room stays, so that no word moves when the poll takes votes no more.
                    !open && !on && "invisible",
                  )}
                >
                  {on && (
                    <Check
                      className="size-3.5"
                      strokeWidth={4}
                      aria-label={row.mine ? t("card.mine") : undefined}
                    />
                  )}
                </span>
              )}
              <span className="relative flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5">
                <span className="max-w-full break-words">{label(row.text)}</span>
                {/* Under a choice too long for one line, whose words then have the whole row. Its
                    room is there before the numbers are, or that would change with them. */}
                <span className="ml-auto min-h-4 min-w-19 text-right text-xs tabular-nums">
                  {!poll.hidden && (
                    <span data-testid="poll-share">
                      {t("card.result", { percent: row.percent, votes: formatted(row.votes) })}
                    </span>
                  )}
                </span>
              </span>
            </>
          );
          return (
            <li key={index}>
              {open ? (
                <button
                  type="button"
                  disabled={disabled}
                  // Not off while its vote is on its way: the browser takes the focus from a button that is.
                  aria-disabled={busy !== undefined || undefined}
                  aria-pressed={on}
                  onClick={() => press(index)}
                  className={cn(box, "cursor-pointer hover:border-ink-faint")}
                >
                  {body}
                </button>
              ) : (
                <div
                  ref={(element) => {
                    if (!element || pressed.current !== index) return;
                    pressed.current = undefined;
                    focusOnOpen(element);
                  }}
                  tabIndex={-1}
                  className={box}
                >
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-ink-soft" data-testid="poll-facts">
        <span
          data-room={longest}
          className="grid break-keep wrap-anywhere before:invisible before:[grid-area:1/1] before:content-[attr(data-room)] *:[grid-area:1/1]"
        >
          <span>{standing}</span>
        </span>
        {room.final && (
          <span className={cn("block", over && "invisible")}>{terms ?? t("card.final")}</span>
        )}
      </p>
      {(room.vote || room.end || room.retract) && (
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          {room.vote && (
            <Button
              size="sm"
              className={cn(!open && "invisible")}
              disabled={waits || !isNewVote(poll, picked)}
              loading={busy === "vote"}
              onClick={() => void send("vote", picked)}
            >
              {t("card.vote")}
            </Button>
          )}
          {room.end && (
            <Button
              variant="ghost"
              size="sm"
              className={cn("px-2", (!end || over) && "invisible")}
              disabled={waits}
              loading={busy === "end"}
              onClick={() => void run("end", () => end?.())}
            >
              {t("card.end")}
            </Button>
          )}
          {room.retract && (
            <Button
              variant="ghost"
              size="sm"
              className={cn("px-2", (!open || poll.mine.length === 0) && "invisible")}
              disabled={waits}
              loading={busy === "retract"}
              onClick={() => void send("retract", [])}
            >
              {t("card.retract")}
            </Button>
          )}
        </div>
      )}
      {problem && <p className="mt-1 text-xs font-bold text-danger">{problem}</p>}
    </section>
  );
}
