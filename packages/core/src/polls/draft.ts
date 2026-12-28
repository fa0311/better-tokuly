import { graphemes } from "../format/graphemes";

/**
 * A poll being written, whichever place it is for. `PollEditor` of each client draws it; what a
 * place takes is its `PollPlace`, and `checkPoll` says what is wrong before anything is sent.
 */
export interface PollDraft {
  question: string;
  /** The rows as typed; empty ones are not sent. */
  choices: string[];
  multiple: boolean;
  /** How long it runs; 0: until somebody ends it. */
  seconds: number;
  results: PollResults;
}

/** Who sees the counts when. */
export const POLL_RESULTS = ["always", "afterVoting", "afterEnd"] as const;
export type PollResults = (typeof POLL_RESULTS)[number];

/** What the server of a place takes there, and what its editor offers. */
export interface PollPlace {
  /** The poll asks its own question; without one the post around it asks. */
  question?: { max: number; required: boolean };
  maxChoices: number;
  /** Characters of a choice, as a person counts them. */
  choiceMax: number;
  /** Several choices may be allowed. */
  multiple: boolean;
  /** The lengths offered, in seconds; 0: until somebody ends it. */
  durations: readonly number[];
  /** The one it starts with. */
  seconds: number;
  /** Whoever asks says when the counts are seen. */
  results: boolean;
}

const HOUR = 3600;
const DAY = 24 * HOUR;

/** The poll of a note: `PollInput` of `tokuly.notes.v1`. */
export const NOTE_POLL: PollPlace = {
  maxChoices: 10,
  choiceMax: 50,
  multiple: true,
  durations: [300, HOUR, 6 * HOUR, DAY, 3 * DAY, 7 * DAY],
  seconds: DAY,
  results: true,
};

/** The poll of a thread: `PollInput` of `tokuly.community.v1`. */
export const THREAD_POLL: PollPlace = {
  maxChoices: 6,
  choiceMax: 80,
  multiple: true,
  durations: [0, HOUR, DAY, 3 * DAY, 7 * DAY],
  seconds: 0,
  results: false,
};

/** The poll of a stream: `CreatePollRequest` of `tokuly.live.v1`. */
export const STREAM_POLL: PollPlace = {
  question: { max: 100, required: true },
  maxChoices: 5,
  choiceMax: 50,
  multiple: false,
  durations: [30, 60, 120, 300, 600],
  seconds: 60,
  results: false,
};

/** A poll in a conversation: `PollInput` of `tokuly.common.v1`. Its question is the message's
 * text; what else it takes is what a note's does. */
export const CHAT_POLL: PollPlace = {
  question: { max: 4000, required: false },
  maxChoices: 10,
  choiceMax: 50,
  multiple: true,
  durations: NOTE_POLL.durations,
  seconds: NOTE_POLL.seconds,
  results: false,
};

export const POLL_MIN_CHOICES = 2;

export const newPoll = (place: PollPlace): PollDraft => ({
  question: "",
  choices: ["", ""],
  multiple: false,
  seconds: place.seconds,
  results: "always",
});

/** A length of time as a `polls:duration.*` key and its count. */
export function pollDuration(seconds: number): { key: string; count: number } {
  if (seconds === 0) return { key: "byHand", count: 0 };
  if (seconds < 60) return { key: "seconds", count: seconds };
  if (seconds < HOUR) return { key: "minutes", count: Math.round(seconds / 60) };
  if (seconds < DAY) return { key: "hours", count: Math.round(seconds / HOUR) };
  return { key: "days", count: Math.round(seconds / DAY) };
}

/** What is wrong with one field, as a `polls:editor.*` key. */
export type PollProblem = "tooLong" | "duplicate";

export interface PollCheck {
  /** The question as the server keeps it. */
  question: string;
  /** The choices to send: the rows that are not empty, cleaned, in order. */
  choices: string[];
  questionProblem?: PollProblem;
  /** One entry per row as typed. */
  choiceProblems: (PollProblem | undefined)[];
  /** The server will take it. */
  ready: boolean;
}

/** Runs of whitespace (line breaks and full-width spaces too) as one space, none at the ends, as the server cleans them. */
export const cleanPollText = (text: string): string => text.split(/\s+/u).filter(Boolean).join(" ");

export function checkPoll(
  draft: Pick<PollDraft, "question" | "choices">,
  place: PollPlace,
): PollCheck {
  // A question that is a message keeps its lines.
  const question = place.question?.required ? cleanPollText(draft.question) : draft.question.trim();
  const questionProblem =
    place.question && graphemes(question).length > place.question.max ? "tooLong" : undefined;
  const choices: string[] = [];
  const choiceProblems = draft.choices.map((row): PollProblem | undefined => {
    const choice = cleanPollText(row);
    if (!choice) return undefined;
    if (graphemes(choice).length > place.choiceMax) return "tooLong";
    // The first of two that say the same is the one kept.
    if (choices.includes(choice)) return "duplicate";
    choices.push(choice);
    return undefined;
  });
  return {
    question,
    choices,
    questionProblem,
    choiceProblems,
    ready:
      !questionProblem &&
      (question !== "" || !place.question?.required) &&
      choiceProblems.every((problem) => problem === undefined) &&
      choices.length >= POLL_MIN_CHOICES &&
      choices.length <= place.maxChoices,
  };
}
