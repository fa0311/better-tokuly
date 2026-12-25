import type { Client } from "@connectrpc/connect";
import { errorReason, notes, toMillis } from "@tokuly/api";

/** A poll as a composer holds it. */
export interface PollDraft {
  choices: string[];
  multiple: boolean;
  durationSeconds: number;
  results: notes.PollResultsVisibility;
}

export const POLL_MAX_CHOICES = 10;
export const POLL_CHOICE_MAX_CHARS = 50;
/** The lengths a composer offers: 5 minutes to a week (the server takes up to 30 days). */
export const POLL_DURATIONS = [300, 3600, 6 * 3600, 86_400, 3 * 86_400, 7 * 86_400] as const;

export function newPoll(): PollDraft {
  return {
    choices: ["", ""],
    multiple: false,
    durationSeconds: 86_400,
    results: notes.PollResultsVisibility.ALWAYS,
  };
}

/** What CreateNote takes for the poll. */
export function pollInput(poll: PollDraft) {
  return {
    choices: poll.choices.map((choice) => choice.trim()),
    multiple: poll.multiple,
    durationSeconds: BigInt(poll.durationSeconds),
    resultsVisibility: poll.results,
  };
}

/** Whether every choice is filled in and they all differ. */
export function pollReady(poll: PollDraft): boolean {
  const choices = poll.choices.map((choice) => choice.trim());
  return choices.every(Boolean) && new Set(choices).size === choices.length;
}

/**
 * What stands under a poll, as `notes:poll.*` string keys and their counts: how many voted, or that the results come
 * later, and how long it runs. A poll of another server may have no end, or not say how many people voted (then the
 * votes are counted).
 */
export function pollFacts(poll: notes.Poll, nowMs: number): [string, number][] {
  const votes = poll.choices.reduce((sum, choice) => sum + Number(choice.votes), 0);
  const voters = Number(poll.voterCount);
  const facts: [string, number][] = [];
  if (!poll.resultsVisible) facts.push(["poll.hidden", 0]);
  else if (voters === 0 && votes > 0) facts.push(["poll.votes", votes]);
  else facts.push(["poll.voters", voters]);
  if (poll.closed) facts.push(["poll.ended", 0]);
  else if (poll.endsAt) facts.push(pollRemaining(toMillis(poll.endsAt), nowMs));
  return facts;
}

/** How long until a poll's end, as a `notes:poll.*` string key and its count. */
export function pollRemaining(endsMs: number, nowMs: number): [string, number] {
  const left = endsMs - nowMs;
  if (left <= 0) return ["poll.ended", 0];
  const minutes = Math.ceil(left / 60_000);
  if (minutes < 60) return ["poll.minutesLeft", minutes];
  const hours = Math.ceil(minutes / 60);
  if (hours < 48) return ["poll.hoursLeft", hours];
  return ["poll.daysLeft", Math.ceil(hours / 24)];
}

/** Each choice's share of the votes, in whole percent. */
export function pollShares(poll: notes.Poll): number[] {
  const total = poll.choices.reduce((sum, choice) => sum + Number(choice.votes), 0);
  return poll.choices.map((choice) =>
    total > 0 ? Math.round((Number(choice.votes) / total) * 100) : 0,
  );
}

/** Whether the reader may still vote: signed in, not voted yet, the poll open. */
export function canVote(poll: notes.Poll, signedIn: boolean): boolean {
  return signedIn && poll.myChoices.length === 0 && !poll.closed;
}

/** The choices ticked in a poll, and the choices they were ticked among (`Poll.choicesVersion`). */
export interface PollPicks {
  version: string;
  choices: number[];
}

export const NO_PICKS: PollPicks = { version: "", choices: [] };

/** What is ticked in `poll`: nothing once it asks something else than when it was ticked. */
export function picksIn(poll: notes.Poll, picks: PollPicks): number[] {
  return picks.version === poll.choicesVersion ? picks.choices : [];
}

/** The picks with the choice `index` ticked, or no longer. */
export function togglePick(poll: notes.Poll, picks: PollPicks, index: number): PollPicks {
  const now = picksIn(poll, picks);
  const choices = now.includes(index) ? now.filter((i) => i !== index) : [...now, index];
  return { version: poll.choicesVersion, choices: choices.sort((a, b) => a - b) };
}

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
