import type { identity } from "@tokuly/api";

/**
 * The server asks for a confirmed address before an account acts, and this
 * one has yet to confirm its: the app shows only the way to do that (the
 * mail again, another address) until the link in the mail is opened.
 */
export function asksToVerifyEmail(me: identity.Me | null): boolean {
  return me?.emailVerificationRequired === true;
}

/** Coming back to the screen twice in a row asks once. */
const ASK_AGAIN_MS = 5_000;

/**
 * Lets a held account in without a reload once its link was opened, in this
 * browser or anywhere else: `recheck` (a token refresh, which brings the new
 * `Me`) runs whenever the app comes back to the screen (`onWake`: a tab
 * shown again, an app brought to the front). Returns the function that
 * stops it.
 */
export function watchEmailVerification(
  held: boolean,
  recheck: () => Promise<unknown>,
  onWake: (listener: () => void) => () => void,
): () => void {
  if (!held) return () => {};
  let asked = 0;
  let asking = false;
  return onWake(() => {
    if (asking || Date.now() - asked < ASK_AGAIN_MS) return;
    asking = true;
    asked = Date.now();
    void recheck()
      .catch(() => {})
      .then(() => {
        asking = false;
      });
  });
}
