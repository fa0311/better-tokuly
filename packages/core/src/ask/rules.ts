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

export const promptRule = textRule({
  max: PROMPT_MAX,
  reason: "PROMPT_TEXT_INVALID",
  required: true,
  stored: cleanText,
});

/** The line above the box; empty for the usual one. */
export const boxPromptRule = textRule({
  max: BOX_PROMPT_MAX,
  reason: "BOX_PROMPT_INVALID",
  stored: cleanText,
});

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
