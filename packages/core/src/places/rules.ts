import { NO_CONTROLS, textRule } from "../text-rules";

/** The rules of the places' forms, with the server's reasons (geo `places.rs`, `place_svc.rs`). */

export const PLACE_NAME_MAX = 60;
export const CHECK_IN_MESSAGE_MAX = 200;

export const placeNameRule = textRule({
  max: PLACE_NAME_MAX,
  reason: "INVALID_NAME",
  required: true,
  pattern: NO_CONTROLS,
});

export const checkInMessageRule = textRule({
  max: CHECK_IN_MESSAGE_MAX,
  reason: "MESSAGE_TOO_LONG",
});

/** Which field a refusal of the server is about. */
export const PLACE_FIELD_OF_REASON = { INVALID_NAME: "name" } as const;
export const CHECK_IN_FIELD_OF_REASON = { MESSAGE_TOO_LONG: "message" } as const;
