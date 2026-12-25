import * as v from "valibot";
import { requiredRule, textRule } from "../text-rules";
import { isRemoteAddress } from "./index";

/** The rules of the federation forms, with the server's reasons. */

/** Who to look for on another server: `@name@host`, or the address of their profile. */
export const remoteAccountRule = v.pipe(
  v.string(),
  v.check(
    (typed) => isRemoteAddress(typed) || /^https?:\/\//.test(typed.trim()),
    "INVALID_ADDRESS",
  ),
);

/** The server a decision is about, by its host; whether that is one, the server says. */
export const serverHostRule = requiredRule("INVALID_HOST");

export const POLICY_REASON_MAX = 500;
/** Why a server is limited; one reason for an empty and a too long text (`instances.rs`). */
export const policyReasonRule = textRule({
  max: POLICY_REASON_MAX,
  reason: "REASON_REQUIRED",
  required: true,
});

/** Which field of the form for another account of one's own a refusal of the server belongs under. */
export const ALIAS_FIELD_OF_REASON = {
  INVALID_ADDRESS: "account",
  ALIAS_IS_SELF: "account",
  ALIAS_LIMIT_REACHED: "account",
  REMOTE_ACCOUNT_NOT_FOUND: "account",
  REMOTE_ACCOUNT_SUSPENDED: "account",
} as const;

/** The same for the form that names the account to move to. */
export const MOVE_TARGET_FIELD_OF_REASON = {
  INVALID_ADDRESS: "account",
  REMOTE_ACCOUNT_NOT_FOUND: "account",
  REMOTE_ACCOUNT_SUSPENDED: "account",
  MOVE_TARGET_IS_SELF: "account",
  MOVE_TARGET_NOT_LINKED: "account",
  MOVE_TARGET_MOVED: "account",
} as const;

/** And for the confirmation of the move. */
export const MOVE_FIELD_OF_REASON = { INVALID_CREDENTIALS: "password" } as const;
