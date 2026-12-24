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
