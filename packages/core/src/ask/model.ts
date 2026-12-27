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

/**
 * What the owner of a box or a prompt shows, as the subject of likes, comments
 * and reports: an answer with its question, or a prompt.
 */
export const questionSubject = (id: string): Subject => ({ type: common.SubjectType.QUESTION, id });

/** A question or a response to a prompt as its recipient got it: what they report. */
export const receivedSubject = (id: string): Subject => ({
  type: common.SubjectType.RECEIVED_QUESTION,
  id,
});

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

/** The audience the form of an answer starts with: the answer's own, or everyone. */
export const firstAnswerAudience = (current?: ask.AnswerAudience): AnswerAudienceKey =>
  ANSWER_AUDIENCES.find(({ value }) => value === current)?.key ?? "public";

/** The public page of a box on `origin`: what a share link and the image card point at. */
export function boxShareUrl(handle: string, origin: string): string {
  return `${origin}/q/${handle}`;
}

/** The public page of a box with one answer brought to the top. */
export function answerShareUrl(handle: string, questionId: string, origin: string): string {
  return `${boxShareUrl(handle, origin)}?a=${questionId}`;
}
