import { type notes, toMillis } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import { canVote, NO_PICKS, picksIn, pollFacts, pollShares, togglePick } from "@tokuly/core/notes";
import { Check } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { remoteEmojiText } from "#/features/federation/remote-emoji-text";
import i18n from "#/lib/i18n";
import { useTheme } from "#/lib/theme";
import { useVote } from "./actions";

const EMOJI_SIZE = 16;

/**
 * A note's poll: the choices to vote for, or the results as bars when the
 * reader may see them (the server says when). Votes are final and private.
 * The poll of a post from another server is the same, with that server's emoji
 * and how old its counts are; a vote goes to its author's server.
 */
export function NotePoll({ note, poll }: { note: notes.Note; poll: notes.Poll }) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const vote = useVote();
  const [picks, setPicks] = useState(NO_PICKS);
  const picked = picksIn(poll, picks);
  const [sending, setSending] = useState(false);
  const open = canVote(poll, true);
  const shares = pollShares(poll);

  const send = async (choices: number[]) => {
    setSending(true);
    await vote(note, poll, choices);
    setSending(false);
  };

  const facts = pollFacts(poll, Date.now()).map(([key, count]) => t(key, { count }));
  if (poll.countedAt)
    facts.push(t("poll.countedAt", { age: compactAge(i18n, toMillis(poll.countedAt)) }));
  return (
    <View testID="note-poll" className="gap-1.5">
      {poll.choices.map((choice, index) => {
        if (open) {
          const selected = picked.includes(index);
          return (
            <Pressable
              key={index}
              testID={`poll-choice-${index}`}
              accessibilityRole={poll.multiple ? "checkbox" : "button"}
              accessibilityState={{ checked: poll.multiple ? selected : undefined }}
              disabled={sending}
              onPress={() => {
                if (!poll.multiple) void send([index]);
                else setPicks(togglePick(poll, picks, index));
              }}
              className={`flex-row items-center gap-2 rounded-xl border-2 px-3 py-2.5 ${selected ? "border-ink bg-brand-soft" : "border-line"}`}
            >
              {poll.multiple && (
                <View
                  className={`size-4 items-center justify-center rounded border-2 border-ink ${selected ? "bg-lime" : ""}`}
                >
                  {selected && <Check color="#17122b" size={10} strokeWidth={4} />}
                </View>
              )}
              <Text className="flex-1 font-bold text-ink">
                {remoteEmojiText(choice.text, poll.emojis, EMOJI_SIZE)}
              </Text>
            </Pressable>
          );
        }
        const mine = poll.myChoices.includes(index);
        return (
          <View key={index} className="overflow-hidden rounded-xl border-2 border-line px-3 py-2.5">
            {poll.resultsVisible && (
              <View
                className={`absolute inset-y-0 left-0 ${mine ? "bg-lime/60" : "bg-surface-3"}`}
                style={{ width: `${shares[index] ?? 0}%` }}
              />
            )}
            <View className="flex-row items-center gap-2">
              {mine && (
                <Check
                  color={colors.ink}
                  size={16}
                  strokeWidth={3}
                  accessibilityLabel={t("poll.mine")}
                />
              )}
              <Text className="flex-1 font-bold text-ink">
                {remoteEmojiText(choice.text, poll.emojis, EMOJI_SIZE)}
              </Text>
              {poll.resultsVisible && (
                <Text className="font-black text-ink">{shares[index] ?? 0}%</Text>
              )}
            </View>
          </View>
        );
      })}
      {open && poll.multiple && (
        <Button
          testID="poll-vote"
          size="sm"
          disabled={picked.length === 0}
          loading={sending}
          onPress={() => void send(picked)}
        >
          {t("poll.vote")}
        </Button>
      )}
      <Text className="text-xs text-ink-faint">{facts.join(" · ")}</Text>
      {open && (
        <Text className="text-xs text-ink-faint">
          {t(note.remote ? "poll.toAuthor" : "poll.final")}
        </Text>
      )}
      {poll.voteUndelivered && (
        <Text testID="poll-undelivered" className="text-xs font-bold text-danger">
          {t("poll.undelivered")}
        </Text>
      )}
    </View>
  );
}
