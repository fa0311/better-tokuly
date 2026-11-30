import * as v from "valibot";

/**
 * The rules of a live poll as the studio forms (web and Tokuly Studio) check
 * them before sending: the server's (live `polls.rs`), which refuses all of
 * them as `POLL_INVALID`; here each says which. Texts count graphemes as
 * stored: runs of blank space made one space, trimmed. `CreatePollRequest`
 * has no `buf.validate` rules yet (a test says so, and fails when it gets
 * them: then read them with `proto-rules`).
 */

export const POLL_QUESTION_MAX = 100;
export const POLL_OPTION_MAX = 50;
export const POLL_OPTIONS_MIN = 2;
export const POLL_OPTIONS_MAX = 5;

/** A poll's text as the server stores it (`split_whitespace` joined by one space). */
export function pollText(text: string): string {
  return text
    .split(/\p{White_Space}+/u)
    .filter(Boolean)
    .join(" ");
}

export const pollQuestionRule = v.pipe(
  v.string(),
  v.transform(pollText),
  v.minGraphemes(1, "POLL_QUESTION_REQUIRED"),
  v.maxGraphemes(POLL_QUESTION_MAX, "POLL_QUESTION_TOO_LONG"),
);

/** One option that was filled in (empty ones are left out of the poll). */
export const pollOptionRule = v.pipe(
  v.string(),
  v.transform(pollText),
  v.maxGraphemes(POLL_OPTION_MAX, "POLL_OPTION_TOO_LONG"),
);

const reasonOf = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

/** A poll being written, checked as the server will. */
export interface PollDraftCheck {
  /** What is wrong with the question, once something was typed. */
  question?: string;
  /** What is wrong with each option field, in the order shown; an empty one is fine. */
  options: (string | undefined)[];
  /** Nothing is wrong and there are enough options: it can be sent. */
  ready: boolean;
  /** What to send: the texts as the server will store them, empty options left out. */
  poll: { question: string; options: string[] };
}

/**
 * Checks a poll as typed: lengths in graphemes, and an option the same as an
 * earlier one (`POLL_OPTION_DUPLICATE`, on the later field).
 */
export function checkPollDraft(question: string, options: readonly string[]): PollDraftCheck {
  const cleaned = options.map(pollText);
  const seen = new Set<string>();
  const optionReasons = cleaned.map((option) => {
    if (option === "") return undefined;
    const reason = reasonOf(pollOptionRule, option);
    if (reason) return reason;
    if (seen.has(option)) return "POLL_OPTION_DUPLICATE";
    seen.add(option);
    return undefined;
  });
  const questionReason =
    pollText(question) === "" ? undefined : reasonOf(pollQuestionRule, question);
  const filled = cleaned.filter(Boolean);
  const ready =
    pollText(question) !== "" &&
    questionReason === undefined &&
    optionReasons.every((reason) => reason === undefined) &&
    filled.length >= POLL_OPTIONS_MIN &&
    filled.length <= POLL_OPTIONS_MAX;
  return {
    question: questionReason,
    options: optionReasons,
    ready,
    poll: { question: pollText(question), options: filled },
  };
}
