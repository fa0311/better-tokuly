import type { Client } from "@connectrpc/connect";
import { errorReason, notes } from "@tokuly/api";
import {
  checkPoll,
  NOTE_POLL,
  newPoll,
  type PollDraft,
  type PollResults,
  type PollView,
  pollEnd,
} from "../polls";

/** A note's poll as the card draws it. */
export function pollOfNote(poll: notes.Poll): PollView {
  const choices = poll.choices.map(({ text, votes }) => ({ text, votes: Number(votes) }));
  const voters = Number(poll.voterCount);
  const afterVoting =
    poll.resultsVisibility === notes.PollResultsVisibility.AFTER_VOTING &&
    poll.myChoices.length === 0;
  return {
    version: poll.choicesVersion,
    question: "",
    choices,
    multiple: poll.multiple,
    mine: poll.myChoices,
    changeable: false,
    closed: poll.closed,
    endsAt: pollEnd(poll.endsAt),
    hidden: poll.resultsVisible ? undefined : afterVoting ? "voting" : "end",
    // Another server may not say how many people its votes are of.
    voters: voters === 0 && choices.some(({ votes }) => votes > 0) ? undefined : voters,
  };
}

/** When the counts of a note's poll are seen, as the API says it. */
const RESULTS = {
  always: notes.PollResultsVisibility.ALWAYS,
  afterVoting: notes.PollResultsVisibility.AFTER_VOTING,
  afterEnd: notes.PollResultsVisibility.AFTER_END,
} satisfies Record<PollResults, notes.PollResultsVisibility>;

/** What `CreateNote` takes for the poll. */
export const pollInput = (poll: PollDraft) => ({
  choices: checkPoll(poll, NOTE_POLL).choices,
  multiple: poll.multiple,
  durationSeconds: BigInt(poll.seconds),
  resultsVisibility: RESULTS[poll.results],
});

/** The poll of a note kept as a draft, to go on writing it. */
export const pollDraftOf = (
  poll: Pick<notes.PollInput, "choices" | "multiple" | "durationSeconds" | "resultsVisibility">,
): PollDraft => ({
  ...newPoll(NOTE_POLL),
  choices: poll.choices,
  multiple: poll.multiple,
  seconds: Number(poll.durationSeconds),
  results:
    (Object.keys(RESULTS) as PollResults[]).find(
      (when) => RESULTS[when] === poll.resultsVisibility,
    ) ?? "always",
});

/**
 * Votes for `choices` of `poll` as the reader sees it. Resolves with the poll to show now, and why the vote was refused
 * if it was: when the poll asks something else by now (its server let its author edit it), that is the poll as it is.
 */
export async function castVote(
  client: Pick<Client<typeof notes.NoteService>, "votePoll" | "getPoll">,
  noteId: string,
  poll: notes.Poll,
  choices: number[],
): Promise<{ poll?: notes.Poll; refused?: unknown }> {
  try {
    const { choicesVersion } = poll;
    return { poll: (await client.votePoll({ noteId, choices, choicesVersion })).poll };
  } catch (refused) {
    if (errorReason(refused) !== "POLL_CHANGED") return { refused };
    // Not loaded: the choices stay as they are, and the next vote for them is refused too.
    const now = await client.getPoll({ noteId }).catch(() => undefined);
    return { poll: now?.poll, refused };
  }
}
