import { community, create, fromDate } from "@tokuly/api";
import { checkPoll, type PollDraft, type PollView, pollEnd, THREAD_POLL } from "../polls";

/** The poll of a `CreateThread` request, its end counted from `now`. */
export const pollInput = (draft: PollDraft, now = Date.now()): community.PollInput =>
  create(community.PollInputSchema, {
    options: checkPoll(draft, THREAD_POLL).choices,
    multipleChoice: draft.multiple,
    closesAt: draft.seconds > 0 ? fromDate(new Date(now + draft.seconds * 1000)) : undefined,
  });

/** A thread's poll as the card draws it. */
export function pollOfThread(poll: community.Poll): PollView {
  return {
    version: "",
    question: "",
    choices: poll.options.map(({ text, voteCount }) => ({ text, votes: voteCount })),
    multiple: poll.multipleChoice,
    mine: poll.options.flatMap(({ id }, index) => (poll.myOptionIds.includes(id) ? [index] : [])),
    changeable: true,
    closed: poll.closed,
    endsAt: pollEnd(poll.closesAt),
    hidden: poll.resultsVisible ? undefined : "voting",
    voters: poll.voterCount,
  };
}
