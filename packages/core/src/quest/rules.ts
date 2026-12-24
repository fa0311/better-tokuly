import { textRule } from "../text-rules";

/** Why a badge is given or taken by hand (quest `badges/svc.rs`). */
export const BADGE_REASON_MAX = 500;
export const badgeReasonRule = textRule({
  max: BADGE_REASON_MAX,
  reason: "REASON_TOO_LONG",
  required: "REASON_REQUIRED",
});
