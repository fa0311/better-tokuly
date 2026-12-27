import type { OwedSignOut } from "@tokuly/api";

/**
 * A sign-out of this browser the server has not answered yet, and what it was to end. No page can
 * delete the refresh cookie, so until then the session goes on: it is not used (`Session` of
 * `@tokuly/api`), and ended with the next thing that is asked, at the next start at the latest.
 */
const KEY = "tokuly.signOutOwed";
const EVERY_SESSION = "everySession";
const EVERY_ACCOUNT = "everyAccount";

export const owedSignOut: OwedSignOut = {
  read() {
    try {
      const said = window.localStorage.getItem(KEY)?.split(" ");
      if (!said) return null;
      return {
        allSessions: said.includes(EVERY_SESSION),
        allAccountsOnDevice: said.includes(EVERY_ACCOUNT),
      };
    } catch {
      return null;
    }
  },
  write(owed) {
    try {
      if (!owed) window.localStorage.removeItem(KEY);
      else
        window.localStorage.setItem(
          KEY,
          ["session", owed.allSessions && EVERY_SESSION, owed.allAccountsOnDevice && EVERY_ACCOUNT]
            .filter(Boolean)
            .join(" "),
        );
    } catch {
      // Nowhere to note it: the sign-out is asked for this once.
    }
  },
};
