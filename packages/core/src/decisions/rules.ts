import { textRule } from "../text-rules";

/** The longest appeal, as the server takes it (`crates/admin/src/appeals.rs`). */
export const APPEAL_TEXT_MAX = 2000;

/** Why a decision should be looked at again; one reason for an empty and a too long text. */
export const appealTextRule = textRule({
  max: APPEAL_TEXT_MAX,
  reason: "APPEAL_TEXT_INVALID",
  required: true,
});

export const APPEAL_FIELD_OF_REASON = { APPEAL_TEXT_INVALID: "text" } as const;
