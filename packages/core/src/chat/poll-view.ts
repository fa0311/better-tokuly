import type { common } from "@tokuly/api";
import { type PollView, pollEnd } from "../polls";

/** A message's poll as the card draws it; the message's text asks it. */
export function pollOfMessage(poll: common.Poll, question: string): PollView {
  return {
    version: "",
    question,
    choices: poll.choices.map(({ text, votes }) => ({ text, votes: Number(votes) })),
    multiple: poll.multiple,
    mine: poll.myChoices,
    changeable: true,
    closed: poll.closed,
    endsAt: pollEnd(poll.endsAt),
    voters: Number(poll.voterCount),
  };
}
