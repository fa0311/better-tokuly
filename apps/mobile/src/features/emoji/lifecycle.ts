import type { AccountLifecycle } from "#/seams/lifecycle";
import { flushUses, forgetEmojiUses } from "./data";

/**
 * Emoji just used and not yet told to the server are told as the account
 * that used them before it leaves; what did not go out by then is dropped
 * ("recently used" is a convenience, not owed work).
 */
export default {
  beforeLeave: (account) => flushUses(account),
  forget: forgetEmojiUses,
} satisfies AccountLifecycle;
