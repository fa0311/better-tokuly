import { useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { pollOfStream, storePoll } from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { STREAM_POLL } from "@tokuly/core/polls";
import { useTranslation } from "react-i18next";
import { PollCard, PollSheet } from "#/features/polls";
import type { Account } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { say } from "#/lib/say";

const polls = (account: Account) => account.api.service(live.LivePollService);

/** A poll in a stream. The streamer and moderators can close it early. */
export function StreamPoll({
  poll,
  canVote,
  canManage,
}: {
  poll: live.Poll;
  canVote: boolean;
  canManage: boolean;
}) {
  const queryClient = useQueryClient();
  const pollId = poll.id;
  const store = (answer: { poll?: live.Poll } | undefined): boolean => {
    storePoll(queryClient, answer?.poll);
    return answer !== undefined;
  };
  return (
    <PollCard
      poll={pollOfStream(poll, canVote)}
      namespace="live"
      vote={
        canVote
          ? async ([index = 0]) =>
              store(
                await asAccount((account) =>
                  polls(account).votePoll({ pollId, option: index + 1 }),
                ),
              )
          : undefined
      }
      end={
        canManage
          ? async () => store(await asAccount((account) => polls(account).endPoll({ pollId })))
          : undefined
      }
      className="mx-3 mt-2"
    />
  );
}

/** Starts a poll on a stream, for the streamer and the channel's moderators. */
export function StreamPollSheet({ streamId, onClose }: { streamId: string; onClose(): void }) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  return (
    <PollSheet
      place={STREAM_POLL}
      title={t("poll.createTitle")}
      lead={t("poll.createLead")}
      submitLabel={t("poll.start")}
      namespace="live"
      send={async ({ question, choices, seconds }) => {
        const answer = await asAccount((account) =>
          polls(account).createPoll({
            streamId,
            question,
            options: choices,
            durationSeconds: seconds,
          }),
        );
        if (!answer) return;
        storePoll(queryClient, answer.poll);
        say(LIVE_ANSWERS, "poll.created");
      }}
      onClose={onClose}
    />
  );
}
