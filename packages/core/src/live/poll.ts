import type { live } from "@tokuly/api";
import { type PollView, pollEnd } from "../polls";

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
