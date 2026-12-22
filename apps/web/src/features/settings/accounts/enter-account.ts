import { announceAccountChange, rememberSession } from "#/stores/session";

/**
 * Opens the app as the account that just became active. Everything cached
 * belongs to the previous one, so the page starts over from the refresh
 * cookie (which now holds the new account), at `to`: a path of this app.
 */
export function enterAccount(to = "/map"): void {
  rememberSession();
  announceAccountChange();
  window.location.assign(to);
}
