import { announceAccountChange, forgetKept, moveOn, rememberSession } from "#/stores/session";

/**
 * Opens the app as the account that just became active. Everything cached
 * belongs to the previous one, so what this browser kept of it goes and the
 * page starts over from the refresh cookie (which now holds the new
 * account), at `to`: a path of this app.
 */
export async function enterAccount(to = "/map"): Promise<void> {
  moveOn();
  await forgetKept();
  rememberSession();
  announceAccountChange();
  window.location.assign(to);
}
