import type { Client } from "@connectrpc/connect";
import type { chat, common } from "@tokuly/api";
import { castVote, type PollView, pollEnd } from "../polls";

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

/** Votes for `choices` of a message's poll as the reader sees it (`castVote`); none takes the vote back. */
export const voteInMessage = (
  client: Pick<Client<typeof chat.MessageService>, "votePoll" | "getMessage">,
  messageId: string,
  poll: common.Poll,
  choices: number[],
) =>
  castVote<common.Poll>({
    vote: () => client.votePoll({ messageId, choices }),
    read: async () => (await client.getMessage({ messageId })).message?.poll,
    closed: { ...poll, closed: true },
  });
