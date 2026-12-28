import { toMillis } from "@tokuly/api";

/**
 * A poll as a card draws it, whichever place it was asked in (`docs/develop/ui.md`, "Polls"): each
 * place's area turns its own poll into one (`pollOfNote`, `pollOfThread`, `pollOfStream`,
 * `pollOfMessage`), so the card and this file know none of them.
 */
export interface PollView {
  /** Which choices these are: what was ticked among others counts no more. */
  version: string;
  /** What is asked; empty where the post around the poll asks it. */
  question: string;
  choices: { text: string; votes: number }[];
  /** A vote may name several choices. */
  multiple: boolean;
  /** What the viewer voted for, as indexes into `choices`. */
  mine: number[];
  /** A vote can be changed and taken back while the poll is open. */
  changeable: boolean;
  /** The server says it is over; `isOver` also goes by `endsAt`. */
  closed: boolean;
  /** Milliseconds; without one it runs until somebody ends it. */
  endsAt?: number;
  /** Until when the counts are kept from the viewer; undefined while they are shown. */
  hidden?: "voting" | "end";
  /** How many people voted; undefined where only the votes are known. */
  voters?: number;
}

export const isOver = (poll: PollView, nowMs: number): boolean =>
  poll.closed || (poll.endsAt !== undefined && poll.endsAt <= nowMs);

/** Whether somebody who may vote here still can. */
export const takesVote = (poll: PollView, nowMs: number): boolean =>
  !isOver(poll, nowMs) && (poll.changeable || poll.mine.length === 0);

/** One choice as its row shows it. */
export interface PollRow {
  text: string;
  votes: number;
  /** Its share of the votes in whole percent. */
  percent: number;
  mine: boolean;
  /** It has the most votes of a poll that is over. */
  won: boolean;
}

export function pollRows(poll: PollView, nowMs: number): PollRow[] {
  const total = poll.choices.reduce((sum, { votes }) => sum + votes, 0);
  const most = Math.max(0, ...poll.choices.map(({ votes }) => votes));
  const over = isOver(poll, nowMs);
  return poll.choices.map(({ text, votes }, index) => ({
    text,
    votes,
    percent: total > 0 ? Math.round((votes / total) * 100) : 0,
    mine: poll.mine.includes(index),
    won: over && most > 0 && votes === most,
  }));
}

/** From here on the time left is a clock that runs. */
const CLOCK_MS = 60 * 60_000;

/** Something a poll says about itself, as a `polls:facts.*` key; `count`, `clock` and `at` fill it in. */
export type PollFact =
  | { key: "voters" | "votes" | "hoursLeft" | "daysLeft"; count: number }
  | { key: "clockLeft"; seconds: number }
  | { key: "until"; at: number }
  | { key: "hiddenUntilVoting" | "hiddenUntilEnd" | "several" | "open" | "ended" };

/** The line under a poll: how many voted, whether several can be chosen, how long it runs. */
export function pollFacts(poll: PollView, nowMs: number): PollFact[] {
  const facts: PollFact[] = [];
  const over = isOver(poll, nowMs);
  if (poll.voters !== undefined && (poll.voters > 0 || !poll.hidden))
    facts.push({ key: "voters", count: poll.voters });
  else if (!poll.hidden)
    facts.push({ key: "votes", count: poll.choices.reduce((sum, { votes }) => sum + votes, 0) });
  if (poll.hidden)
    facts.push({ key: poll.hidden === "voting" ? "hiddenUntilVoting" : "hiddenUntilEnd" });
  if (poll.multiple) facts.push({ key: "several" });
  if (over) facts.push({ key: "ended" });
  else if (poll.endsAt === undefined) facts.push({ key: "open" });
  else {
    const left = poll.endsAt - nowMs;
    if (left < CLOCK_MS) facts.push({ key: "clockLeft", seconds: Math.ceil(left / 1000) });
    else {
      // Rounded, not up: a clock seconds behind the server's makes no 25 hours of a day.
      const hours = Math.round(left / 3_600_000);
      facts.push(
        hours < 48
          ? { key: "hoursLeft", count: hours }
          : { key: "daysLeft", count: Math.round(hours / 24) },
        { key: "until", at: poll.endsAt },
      );
    }
  }
  return facts;
}

/** How often a card reads the clock on the way to the end: every second once its own clock runs. */
export const tickOf = (poll: PollView, nowMs: number): number =>
  poll.endsAt !== undefined && poll.endsAt - nowMs <= CLOCK_MS + 60_000 ? 1000 : 60_000;

/** The choices ticked in a poll of several, and the choices they were ticked among. */
export interface PollPicks {
  version: string;
  choices: number[];
}

/** What is ticked: the vote there is until something was ticked, and again once the poll asks something else. */
export const picksIn = (poll: PollView, picks: PollPicks | undefined): number[] =>
  picks?.version === poll.version ? picks.choices : poll.mine;

/** The picks with the choice `index` ticked, or no longer. */
export function togglePick(poll: PollView, picks: PollPicks | undefined, index: number): PollPicks {
  const now = picksIn(poll, picks);
  const choices = now.includes(index) ? now.filter((i) => i !== index) : [...now, index];
  return { version: poll.version, choices: choices.sort((a, b) => a - b) };
}

/** Whether what is ticked is a vote, and another one than there is. */
export const isNewVote = (poll: PollView, picked: readonly number[]): boolean =>
  picked.length > 0 &&
  (picked.length !== poll.mine.length || picked.some((index) => !poll.mine.includes(index)));

/** When a poll ends as `PollView` has it, from the time the API gives. */
export const pollEnd = (at: Parameters<typeof toMillis>[0] | undefined): number | undefined =>
  at && toMillis(at);

/** What a card has under its choices, each of them or not. */
export interface PollRoom {
  vote: boolean;
  end: boolean;
  retract: boolean;
  final: boolean;
}

export const POLL_ROOM = ["vote", "end", "retract", "final"] as const satisfies (keyof PollRoom)[];

/**
 * What the viewer can do with the poll now, and with that what the card needs room for. A card keeps
 * the room it once had (`held`): a vote or the end takes a button away, never its place, or
 * everything under the card would move.
 */
export function pollRoom(
  poll: PollView,
  nowMs: number,
  viewer: { votes: boolean; ends: boolean },
  held?: PollRoom,
): PollRoom {
  const over = isOver(poll, nowMs);
  const votes = viewer.votes && !over;
  return {
    vote: held?.vote || (votes && poll.multiple && takesVote(poll, nowMs)),
    end: held?.end || (viewer.ends && !over),
    retract: held?.retract || (votes && poll.changeable),
    final: held?.final || (votes && !poll.changeable),
  };
}
