import type { common } from "@tokuly/api";
import * as shared from "@tokuly/core/ask";

/** Limits of the API and the muted-word field are `@tokuly/core/ask`. */
export {
  BOX_PROMPT_MAX,
  MUTED_WORD_MAX,
  MUTED_WORDS_MAX,
  parseMutedWords,
} from "@tokuly/core/ask";

/** A text the server sends in both languages, in the one the app is shown in. */
export function localized(text: common.LocalizedText | undefined, language: string): string {
  if (!text) return "";
  return (language.startsWith("ja") ? text.ja || text.en : text.en || text.ja) ?? "";
}

/** The public page of a box: what a share link and the image card point at. */
export function boxShareUrl(handle: string, origin: string = window.location.origin): string {
  return shared.boxShareUrl(handle, origin);
}

/** The public page of a box with one answer brought to the top. */
export function answerShareUrl(
  handle: string,
  questionId: string,
  origin: string = window.location.origin,
): string {
  return shared.answerShareUrl(handle, questionId, origin);
}
