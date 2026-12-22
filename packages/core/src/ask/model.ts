import { ask, common } from "@tokuly/api";
import type { Subject } from "../engagement";

/** Limits of the API, for counters and `maxLength`. */
export const QUESTION_MAX = 300;
export const ANSWER_MAX = 1000;

/** Limits of the box's settings, for counters and checks before saving. */
export const BOX_PROMPT_MAX = 80;
export const MUTED_WORD_MAX = 30;
export const MUTED_WORDS_MAX = 100;

/**
 * Splits the muted-word field into words: separated by commas (either
 * width), Japanese commas or line breaks; trimmed, without empties and
 * repeats.
 */
export function parseMutedWords(input: string): string[] {
  const seen = new Set<string>();
  for (const piece of input.split(/[,、，\n]/)) {
    const word = piece.trim();
    if (word) seen.add(word);
  }
  return [...seen];
}

/** Length as the server counts it: characters, not UTF-16 units (an emoji is one). */
export const charCount = (text: string): number => Array.from(text).length;

/** A question (with its answer) as the subject of likes, comments and reports. */
export const questionSubject = (id: string): Subject => ({ type: common.SubjectType.QUESTION, id });

/** Whether likes and comments exist for this answer: only on the Q&A page (public or friends). */
export const hasEngagement = (question: ask.Question): boolean =>
  question.answer?.audience === ask.AnswerAudience.PUBLIC ||
  question.answer?.audience === ask.AnswerAudience.FRIENDS;

/** Who can read an answer (`answer.audiences.<key>` in the strings), widest first. */
export const ANSWER_AUDIENCES = [
  { key: "public", value: ask.AnswerAudience.PUBLIC },
  { key: "friends", value: ask.AnswerAudience.FRIENDS },
  { key: "private", value: ask.AnswerAudience.PRIVATE },
] as const;
export type AnswerAudienceKey = (typeof ANSWER_AUDIENCES)[number]["key"];

/**
 * The audiences someone may choose for an answer, and the one the form starts with: under 16
 * (`Me.publicPostingLimited`) an answer for everyone is stored for friends, on every save, so it is
 * not offered, also for an answer that was public before.
 */
export function answerAudiences(publicPostingLimited: boolean, current?: ask.AnswerAudience) {
  const offered = ANSWER_AUDIENCES.filter(({ key }) => !publicPostingLimited || key !== "public");
  const initial = offered.find(({ value }) => value === current) ?? offered[0];
  return { offered, initial: (initial?.key ?? "private") as AnswerAudienceKey };
}

/** The public page of a box on `origin`: what a share link and the image card point at. */
export function boxShareUrl(handle: string, origin: string): string {
  return `${origin}/q/${handle}`;
}

/** The public page of a box with one answer brought to the top. */
export function answerShareUrl(handle: string, questionId: string, origin: string): string {
  return `${boxShareUrl(handle, origin)}?a=${questionId}`;
}

/**
 * Whether something sent to a person goes out under the sender's name.
 * Anonymous by default; signed when the sender chooses it, or when it was the
 * only way in from the start. A recipient who stops hiding senders while one
 * is writing (read again after they lost a friend) signs nothing by itself:
 * the sender keeps the choice, and sending waits (`allowed`) until they sign.
 */
export function signature(input: {
  allowSigned: boolean;
  anonymousAvailable: boolean;
  /** Whether anonymity was available when the sender began writing. */
  beganAnonymous: boolean;
  wantSigned: boolean;
}): { choice: boolean; signed: boolean; allowed: boolean } {
  const { allowSigned, anonymousAvailable, beganAnonymous, wantSigned } = input;
  const choice = allowSigned && (anonymousAvailable || beganAnonymous);
  const signed = allowSigned && (wantSigned || !choice);
  return { choice, signed, allowed: signed || anonymousAvailable };
}
