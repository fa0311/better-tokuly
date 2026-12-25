import { cleanLine, NO_CONTROLS, textRule } from "../text-rules";
import { CLIP_TITLE_LENGTH } from "./clips";
import { BANNED_WORD_LENGTH, RESTRICT_REASON_LENGTH } from "./moderation";

/** The rules of the live forms, with the server's reasons (the live crate's `clips.rs`, `overlays.rs`, `chat.rs`). */

export const OVERLAY_NAME_MAX = 50;
export const OVERLAY_CSS_MAX = 50_000;

export const clipTitleRule = textRule({
  max: CLIP_TITLE_LENGTH,
  reason: "CLIP_TITLE_INVALID",
  required: true,
  stored: cleanLine,
  count: "graphemes",
});

const overlayName = {
  max: OVERLAY_NAME_MAX,
  reason: "OVERLAY_NAME_INVALID",
  stored: cleanLine,
  count: "graphemes",
} as const;
export const overlayNameRule = textRule({ ...overlayName, required: true });
/** A new widget is called after its kind until someone names it. */
export const newOverlayNameRule = textRule(overlayName);
/** Counted as it is, blanks and all. */
export const overlayCssRule = textRule({
  max: OVERLAY_CSS_MAX,
  reason: "OVERLAY_CSS_TOO_LONG",
  stored: (css) => css,
});

export const restrictReasonRule = textRule({
  max: RESTRICT_REASON_LENGTH,
  reason: "RESTRICTION_INVALID",
  count: "graphemes",
  pattern: NO_CONTROLS,
});
export const bannedWordRule = textRule({
  max: BANNED_WORD_LENGTH,
  reason: "BANNED_WORDS_INVALID",
  required: true,
  count: "graphemes",
  pattern: NO_CONTROLS,
});

/** Which field of the live forms a refusal is about. */
export const CLIP_FIELD_OF_REASON = { CLIP_TITLE_INVALID: "title" } as const;
export const RESTRICT_FIELD_OF_REASON = { RESTRICTION_INVALID: "reason" } as const;
export const BANNED_WORD_FIELD_OF_REASON = { BANNED_WORDS_INVALID: "word" } as const;
export const OVERLAY_FIELD_OF_REASON = {
  OVERLAY_NAME_INVALID: "name",
  OVERLAY_CSS_TOO_LONG: "customCss",
} as const;
export const NEW_OVERLAY_FIELD_OF_REASON = { OVERLAY_NAME_INVALID: "name" } as const;
