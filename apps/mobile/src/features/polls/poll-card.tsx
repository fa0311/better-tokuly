import { compactCount } from "@tokuly/core/engagement";
import { DEFAULT_TIME_ZONE, durationClock, formatDate } from "@tokuly/core/format";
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
import { BarChart3, Check } from "lucide-react-native";
import { type ReactNode, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { toast } from "#/components/toast";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { useMe } from "#/features/session/store";
import { useNowUntil } from "#/lib/clock";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";

const EMOJI_SIZE = 16;

/**
 * A poll, the same wherever it was asked (`docs/develop/ui.md`, "Polls") and as on the web: a tap on
 * a choice votes, or ticks it where several can be chosen, and every row keeps its place while its
 * bar moves. The place says what the poll is (`@tokuly/core/polls`) and what a vote does.
 */
export function PollCard({
  poll,
  vote,
  end,
  namespace,
  heading,
  label,
  terms,
  facts = [],
  problem,
  disabled = false,
  onLongPress,
  className = "",
}: {
  poll: PollView;
  /**
   * Sends the vote (no choice: takes it back) and stores what came back: `true` when it was taken for the person still
   * here. A refusal is thrown, and the card says it. Left out for who may not vote.
   */
  vote?(choices: number[]): Promise<boolean>;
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
  /** What holding the thing around the poll does: its choices take the touch. */
  onLongPress?(): void;
  className?: string;
}) {
  const { t, i18n } = useTranslation("polls");
  const { colors } = useTheme();
  const withEmoji = useEmojiText();
  const zone = useMe()?.timeZone || DEFAULT_TIME_ZONE;
  const now = useNowUntil(poll.closed ? undefined : poll.endsAt, tickOf(poll, Date.now()));
  const [picks, setPicks] = useState<PollPicks>();
  const [busy, setBusy] = useState<"vote" | "retract" | "end">();
  // Not `busy`: that is only known after the next redraw, and a second tap can come before it.
  const sending = useRef(false);
  const waits = disabled || busy !== undefined;
  const open = vote !== undefined && takesVote(poll, now);
  const picked = picksIn(poll, picks);
  const viewer = { votes: vote !== undefined, ends: end !== undefined };
  const [held, setHeld] = useState(() => pollRoom(poll, now, viewer));
  const room = pollRoom(poll, now, viewer, held);
  // Kept from one draw to the next: what goes leaves its place (`pollRoom`).
  if (POLL_ROOM.some((part) => room[part] !== held[part])) setHeld(room);
  const over = isOver(poll, now);
  const formatted = (count: number) => compactCount(count, i18n.language);
  const text = label ?? ((each: string) => withEmoji(each, EMOJI_SIZE));

  const run = async (what: NonNullable<typeof busy>, work: () => unknown) => {
    if (sending.current) return;
    sending.current = true;
    setBusy(what);
    try {
      await work();
    } catch (error) {
      toast.error(errorMessage(error, { namespace }));
    } finally {
      sending.current = false;
      setBusy(undefined);
    }
  };
  const send = (what: "vote" | "retract", choices: number[]) =>
    run(what, async () => {
      const taken = await vote?.(choices);
      setPicks(undefined);
      if (taken) say(POLLS_ANSWERS, what === "vote" ? "card.voted" : "card.retracted");
    });
  const press = (index: number) => {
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
    <View
      testID="poll"
      accessibilityLabel={t("title")}
      className={`rounded-2xl border-2 border-line bg-surface p-3 ${className}`}
    >
      {(heading || poll.question !== "") && (
        <View className="mb-2 flex-row items-start gap-2">
          <View className="pt-0.5">
            <BarChart3 size={16} color={colors["word-brand"]} />
          </View>
          <View className="min-w-0 flex-1">
            {heading ?? (
              <Text className="text-sm font-black text-ink">
                {withEmoji(poll.question, EMOJI_SIZE)}
              </Text>
            )}
          </View>
        </View>
      )}
      <View className="gap-1.5">
        {pollRows(poll, now).map((row, index) => {
          const on = open ? picked.includes(index) : row.mine;
          return (
            // Drawn by hand: a choice, with its share as the ground its words stand on.
            <Pressable
              key={index}
              testID={`poll-choice-${index}`}
              accessibilityRole={!vote ? "text" : poll.multiple ? "checkbox" : "radio"}
              accessibilityState={{ checked: vote ? on : undefined, disabled: !open || waits }}
              // Still held for the menu when it takes no vote.
              onPress={open && !waits ? () => press(index) : undefined}
              onLongPress={onLongPress}
              delayLongPress={300}
              className={`min-h-11 flex-row items-center gap-2.5 overflow-hidden rounded-xl border-2 px-3 py-2 ${open && on ? "border-ink" : "border-line"}`}
            >
              {!poll.hidden && (
                // A share of this box: of the row itself it would be one of what its padding leaves.
                <View className="absolute inset-0">
                  <View
                    className={`h-full ${row.mine || row.won ? "bg-lime/60" : "bg-surface-3"}`}
                    style={{ width: `${row.percent}%` }}
                  />
                </View>
              )}
              {vote && (
                <View
                  className={`size-5 items-center justify-center border-2 border-ink ${poll.multiple ? "rounded-md" : "rounded-full"} ${on ? "bg-lime" : ""} ${
                    // The room stays, so that no word moves when the poll takes votes no more.
                    !open && !on ? "opacity-0" : ""
                  }`}
                >
                  {on && (
                    <Check
                      size={12}
                      strokeWidth={4}
                      color="#17122b"
                      accessibilityLabel={row.mine ? t("card.mine") : undefined}
                    />
                  )}
                </View>
              )}
              <View className="min-w-0 flex-1 flex-row flex-wrap items-center gap-x-2.5">
                <Text className="max-w-full text-sm font-bold text-ink">{text(row.text)}</Text>
                {/* Under a choice too long for one line, whose words then have the whole row. Its
                    room is there before the numbers are, or that would change with them. */}
                <View className="ml-auto min-h-4 min-w-[76px] items-end">
                  {!poll.hidden && (
                    <Text
                      testID="poll-share"
                      className="text-xs font-bold text-ink"
                      style={{ fontVariant: ["tabular-nums"] }}
                    >
                      {t("card.result", { percent: row.percent, votes: formatted(row.votes) })}
                    </Text>
                  )}
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>
      <View className="mt-2">
        <View>
          <Kept shown={false}>
            <Text className="text-xs">{longest}</Text>
          </Kept>
          <Text testID="poll-facts" className="absolute inset-x-0 top-0 text-xs text-ink-soft">
            {standing}
          </Text>
        </View>
        {room.final && (
          <Kept shown={!over}>
            <Text className="text-xs text-ink-soft">{terms ?? t("card.final")}</Text>
          </Kept>
        )}
      </View>
      {(room.vote || room.end || room.retract) && (
        <View className="mt-1.5 flex-row flex-wrap items-center gap-x-2 gap-y-1">
          {room.vote && (
            <Kept shown={open}>
              <Button
                testID="poll-vote"
                size="sm"
                disabled={waits || !isNewVote(poll, picked)}
                loading={busy === "vote"}
                onPress={() => void send("vote", picked)}
              >
                {t("card.vote")}
              </Button>
            </Kept>
          )}
          {room.end && (
            <Kept shown={end !== undefined && !over}>
              <Button
                testID="poll-end"
                variant="ghost"
                size="sm"
                disabled={waits}
                loading={busy === "end"}
                onPress={() => void run("end", () => end?.())}
              >
                {t("card.end")}
              </Button>
            </Kept>
          )}
          {room.retract && (
            <Kept shown={open && poll.mine.length > 0}>
              <Button
                testID="poll-retract"
                variant="ghost"
                size="sm"
                disabled={waits}
                loading={busy === "retract"}
                onPress={() => void send("retract", [])}
              >
                {t("card.retract")}
              </Button>
            </Kept>
          )}
        </View>
      )}
      {problem && (
        <Text testID="poll-problem" className="mt-1 text-xs font-bold text-danger">
          {problem}
        </Text>
      )}
    </View>
  );
}

/** A part of the card that can go and leaves its place (`pollRoom`): nobody sees, reads or presses it then. */
function Kept({ shown, children }: { shown: boolean; children: ReactNode }) {
  return (
    <View
      className={shown ? "" : "opacity-0"}
      pointerEvents={shown ? "auto" : "none"}
      accessibilityElementsHidden={!shown}
      importantForAccessibility={shown ? "auto" : "no-hide-descendants"}
    >
      {children}
    </View>
  );
}
