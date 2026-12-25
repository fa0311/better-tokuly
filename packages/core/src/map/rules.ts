import { NO_CONTROLS, textRule } from "../text-rules";

/** The rules of the map's forms, with the server's reasons (geo `shares.rs`). */

export const SHARE_LABEL_MAX = 60;

/** What a live share is called, for its owner only. */
export const shareLabelRule = textRule({
  max: SHARE_LABEL_MAX,
  reason: "LABEL_TOO_LONG",
  pattern: NO_CONTROLS,
});

/** Which field a refusal of the server belongs under. */
export const SHARE_FIELD_OF_REASON = { LABEL_TOO_LONG: "label" } as const;
