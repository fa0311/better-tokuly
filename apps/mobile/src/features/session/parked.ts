import { errorReason } from "@tokuly/api";
import { parkedTokens } from "./vault";

/**
 * Everything that reads or rotates a parked account's refresh token (a
 * switch, a removal, parking an account, giving something up for one) runs
 * one after the other: a token sent twice — a switch and a refresh of the
 * same session at once — revokes that session (REFRESH_TOKEN_REUSE).
 */
let parkedQueue: Promise<unknown> = Promise.resolve();

export function withParkedTokens<T>(work: () => Promise<T>): Promise<T> {
  const run = parkedQueue.then(work);
  parkedQueue = run.catch(() => {});
  return run;
}

/**
 * Settles what a parked account still owes the server, such as a push
 * registration a switch could not remove. The server gives a parked account
 * no access token (that takes a switch, and its second factor), so there is
 * no working *as* one: `giveUp` hands its refresh token in with a call of the
 * account in use, and the server takes something back for it. The token stays
 * the one it was. Also done when the device or the server no longer has the
 * session: what it had went with it. Throws when the server was not told.
 */
export function giveUpForParked(
  sessionId: string,
  giveUp: (refreshToken: string) => Promise<unknown>,
): Promise<void> {
  return withParkedTokens(async () => {
    const token = (await parkedTokens())[sessionId];
    if (token) await giveUp(token).catch(unlessGone);
  });
}

/** For a request about a session of this device: that it has ended already is as good as an answer. */
export function unlessGone(error: unknown): void {
  if (errorReason(error) !== "ACCOUNT_NOT_ON_DEVICE") throw error;
}
