import { textRule } from "../text-rules";

/** The rules of the friends forms, with the server's reasons (social `circles.rs`). */

export const CIRCLE_NAME_MAX = 30;

/** A circle's name: 1–30 characters, control characters dropped (`normalize_name`). */
export const circleNameRule = textRule({
  max: CIRCLE_NAME_MAX,
  reason: "NAME_TOO_LONG",
  required: "NAME_REQUIRED",
  stored: (text) => text.replace(/\p{Cc}/gu, "").trim(),
  count: "graphemes",
});

/** Which field a refusal of the server belongs under. */
export const CIRCLE_FIELD_OF_REASON = { NAME_REQUIRED: "name", NAME_TOO_LONG: "name" } as const;
