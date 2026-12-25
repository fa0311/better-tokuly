import * as v from "valibot";
import { cleanText, codePoints, textRule } from "../text-rules";
import {
  BOX_PROMPT_MAX,
  MUTED_WORD_MAX,
  MUTED_WORDS_MAX,
  parseMutedWords,
  QUESTION_MAX,
} from "./model";
import { PROMPT_MAX } from "./prompts";

/** The rules of the question box's forms, with the server's reasons (ask `text.rs`). */

/** A question; a response to a prompt has the same length (`RESPONSE_TEXT_INVALID` there). */
export const questionRule = textRule({
  max: QUESTION_MAX,
  reason: "QUESTION_TEXT_INVALID",
  required: true,
  stored: cleanText,
});

/** Which field a refusal of a question, or of a response to a prompt, belongs under. */
export const QUESTION_FIELD_OF_REASON = {
  QUESTION_TEXT_INVALID: "text",
  RESPONSE_TEXT_INVALID: "text",
} as const;

export const promptRule = textRule({
  max: PROMPT_MAX,
  reason: "PROMPT_TEXT_INVALID",
  required: true,
  stored: cleanText,
});

export const PROMPT_FIELD_OF_REASON = { PROMPT_TEXT_INVALID: "text" } as const;

/** The line above the box; empty for the usual one. */
export const boxPromptRule = textRule({
  max: BOX_PROMPT_MAX,
  reason: "BOX_PROMPT_INVALID",
  stored: cleanText,
});

export const BOX_PROMPT_FIELD_OF_REASON = { BOX_PROMPT_INVALID: "prompt" } as const;

/** Words typed to add to the filter (`a, b`), each short enough: how many fit is `mutedWordsFit`. */
export const mutedWordsRule = v.pipe(
  v.string(),
  v.check(
    (typed) => parseMutedWords(typed).every((word) => codePoints(word) <= MUTED_WORD_MAX),
    "MUTED_WORDS_INVALID",
  ),
);

/** Whether the filter still has room for the words typed (`words` are those it has). */
export const mutedWordsFit = (words: readonly string[], typed: string) =>
  new Set([...words, ...parseMutedWords(typed)]).size <= MUTED_WORDS_MAX;

export const MUTED_WORDS_FIELD_OF_REASON = { MUTED_WORDS_INVALID: "words" } as const;
