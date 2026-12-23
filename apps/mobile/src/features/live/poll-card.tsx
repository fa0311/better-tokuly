import { useQueryClient } from "@tanstack/react-query";
import { live, toMillis } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { pollShares, storePoll } from "@tokuly/core/live";
import { BarChart3, Check } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useNow } from "#/lib/clock";
import { clock } from "./parts";
import { useWrite } from "./studio/write";

/**
 * A poll in a stream: tap an option to cast the one vote, then watch the
 * bars move as everyone's votes come in. The streamer and moderators can
 * close it early.
 */
export function PollCard({
  poll,
  canVote,
  canManage,
}: {
  poll: live.Poll;
  canVote: boolean;
  canManage: boolean;
}) {
  const { t, i18n } = useTranslation("live");
  const queryClient = useQueryClient();
  const now = useNow(1000);
  const closed = poll.endedAt !== undefined;
  const left = poll.endsAt ? Math.max(0, Math.ceil((toMillis(poll.endsAt) - now) / 1000)) : 0;
  const shares = pollShares(poll);
  const voted = poll.viewerChoice > 0;
  const showResults = voted || closed || !canVote;
  const leading = Math.max(...poll.options.map((option) => Number(option.voteCount)));

  const store = (answer: { poll?: live.Poll }) => storePoll(queryClient, answer.poll);
  const vote = useWrite(
    `live-poll-${poll.id}`,
    (account, option: number) =>
      account.api.service(live.LivePollService).votePoll({ pollId: poll.id, option }),
    store,
    { once: true },
  );
  const end = useWrite(
    `live-poll-${poll.id}`,
    (account, pollId: string) => account.api.service(live.LivePollService).endPoll({ pollId }),
    store,
    { once: true },
  );
  const busy = vote.isPending || end.isPending;

  return (
    <View testID="poll-card" className="mx-3 mt-2 rounded-2xl border-2 border-line bg-surface p-3">
      <View className="flex-row items-start gap-2">
        <BarChart3 size={16} color="#7c5cff" />
        <Text className="min-w-0 flex-1 text-sm font-black text-ink">{poll.question}</Text>
        <Text className="text-xs font-bold text-ink-soft" style={{ fontVariant: ["tabular-nums"] }}>
          {closed ? t("poll.closed") : t("poll.left", { clock: clock(left) })}
        </Text>
      </View>
      <View className="mt-2 gap-1.5">
        {poll.options.map((option, index) => {
          const choice = index + 1;
          const mine = poll.viewerChoice === choice;
          const wins = closed && leading > 0 && Number(option.voteCount) === leading;
          return (
            <Pressable
              key={choice}
              testID={`poll-option-${choice}`}
              accessibilityRole="button"
              accessibilityState={{ selected: mine }}
              disabled={!canVote || voted || closed || busy}
              onPress={() => vote.write(choice)}
              className="min-h-11 flex-row items-center gap-2 overflow-hidden rounded-xl border-2 border-line px-3 py-2"
            >
              <View
                className={`absolute inset-y-0 left-0 ${mine || wins ? "bg-lime" : "bg-brand-soft"}`}
                style={{ width: showResults ? `${shares[index] ?? 0}%` : "0%" }}
              />
              {mine && <Check size={16} color="#17122b" accessibilityLabel={t("poll.yourVote")} />}
              <Text className="min-w-0 flex-1 text-sm font-bold text-ink">{option.text}</Text>
              {showResults && (
                <Text testID="poll-share" className="text-sm font-bold text-ink">
                  {shares[index]}%
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
      <View className="mt-2 flex-row items-center justify-between">
        <Text testID="poll-votes" className="text-xs font-bold text-ink-faint">
          {t("poll.votes", { formatted: compactCount(Number(poll.totalVotes), i18n.language) })}
        </Text>
        {canManage && !closed && (
          <Pressable
            testID="poll-end"
            accessibilityRole="button"
            disabled={busy}
            onPress={() => end.write(poll.id)}
            className="min-h-11 justify-center px-2"
          >
            <Text className="text-sm font-black text-ink-soft">{t("poll.end")}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
