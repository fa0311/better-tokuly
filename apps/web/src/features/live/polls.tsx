import { useQueryClient } from "@tanstack/react-query";
import type { live } from "@tokuly/api";
import { pollOfStream, storePoll, voteInStream } from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { STREAM_POLL } from "@tokuly/core/polls";
import { PollCard, PollDialog } from "#/features/polls";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { pollClient } from "./api";

/** A poll in a stream. The streamer and moderators can close it early. */
export function StreamPoll({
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
  const queryClient = useQueryClient();
  return (
    <PollCard
      poll={pollOfStream(poll, canVote)}
      namespace="live"
      vote={
        canVote
          ? async ([index = 0]) => {
              const answer = await voteInStream(pollClient(), poll, index);
              storePoll(queryClient, answer.poll);
              if (answer.refused) throw answer.refused;
            }
          : undefined
      }
      end={
        canManage
          ? async () =>
              storePoll(queryClient, (await pollClient().endPoll({ pollId: poll.id })).poll)
          : undefined
      }
      className={className}
    />
  );
}

/** Opens a poll in a stream. */
export function CreatePollDialog({ streamId, onClose }: { streamId: string; onClose(): void }) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  return (
    <PollDialog
      place={STREAM_POLL}
      onClose={onClose}
      title={t("poll.createTitle")}
      lead={t("poll.createLead")}
      submitLabel={t("poll.start")}
      namespace="live"
      send={async ({ question, choices, seconds }) => {
        const { poll } = await pollClient().createPoll({
          streamId,
          question,
          options: choices,
          durationSeconds: seconds,
        });
        storePoll(queryClient, poll);
        say(LIVE_ANSWERS, "poll.created");
      }}
    />
  );
}
