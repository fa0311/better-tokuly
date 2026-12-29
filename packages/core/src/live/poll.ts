import type { Client } from "@connectrpc/connect";
import { fromDate, type live } from "@tokuly/api";
import { castVote, type PollView, pollEnd } from "../polls";

/** A stream's poll; to somebody who can still vote its counts come with their vote. */
export function pollOfStream(poll: live.Poll, canVote: boolean): PollView {
  const closed = poll.endedAt !== undefined;
  return {
    version: poll.id,
    question: poll.question,
    choices: poll.options.map(({ text, voteCount }) => ({ text, votes: Number(voteCount) })),
    multiple: false,
    mine: poll.viewerChoice > 0 ? [poll.viewerChoice - 1] : [],
    changeable: false,
    closed,
    endsAt: pollEnd(poll.endsAt),
    hidden: canVote && !closed && poll.viewerChoice === 0 ? "voting" : undefined,
    voters: Number(poll.totalVotes),
  };
}

/** Votes for the choice at `index` of a stream's poll as the viewer sees it (`castVote`). */
export const voteInStream = (
  client: Pick<Client<typeof live.LivePollService>, "votePoll" | "listPolls">,
  poll: live.Poll,
  index: number,
) =>
  castVote<live.Poll>({
    vote: () => client.votePoll({ pollId: poll.id, option: index + 1 }),
    read: async () =>
      (await client.listPolls({ streamId: poll.streamId, page: { limit: 30 } })).polls.find(
        ({ id }) => id === poll.id,
      ),
    closed: { ...poll, endedAt: fromDate(new Date()) },
  });
