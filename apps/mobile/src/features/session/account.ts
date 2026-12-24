import type { Api } from "@tokuly/api";
import { api } from "#/lib/api";
import { withParkedTokens } from "./parked";
import { useSessionStore } from "./store";
import { activeLeft, parkedTokens } from "./vault";

/**
 * The account a piece of work was started as: its session and the API object
 * that speaks for it. Captured before the first await, and checked after every
 * one: a switch or a sign-out replaces the active API (and the token store
 * behind it), so anything that went on with the old object afterwards could
 * end up speaking as the next account.
 */
export interface Account {
  sessionId: string;
  userId: string;
  api: Api;
}

/** The work's account is no longer the active one: it stops, and waits for it to come back. */
export class AccountChanged extends Error {
  constructor() {
    super("the account changed");
    this.name = "AccountChanged";
  }
}

/** The active account, or `null` while nobody is signed in. */
export function currentAccount(): Account | null {
  const { state } = useSessionStore.getState();
  if (state.status !== "signedIn") return null;
  return { sessionId: state.sessionId, userId: state.me.user?.id ?? "", api: api() };
}

export function isActive(account: Account): boolean {
  const { state } = useSessionStore.getState();
  return (
    state.status === "signedIn" && state.sessionId === account.sessionId && api() === account.api
  );
}

/** Throws `AccountChanged` unless `account` is still the one in use. */
export function ensureActive(account: Account): void {
  if (!isActive(account)) throw new AccountChanged();
}

/**
 * The sessions this device holds: the one in use and the parked ones. What a
 * feature keeps here for a session that is not among them can go. Asked
 * between switches: during one, the account coming in is neither parked nor
 * in use yet, and what is kept for it would go. `null` while that is not
 * known: signed out, but with a token the next start resumes with (the server did not answer, or
 * refused for now), which does not say whose it is.
 */
export function accountsOnDevice(): Promise<Set<string> | null> {
  return withParkedTokens(async () => {
    const ids = new Set(Object.keys(await parkedTokens()));
    const { state } = useSessionStore.getState();
    if (state.status === "unknown") return null;
    if (state.status === "signedOut" && !state.setAside && (await activeLeft())) return null;
    if (state.status === "signedIn") ids.add(state.sessionId);
    // Not moved to the parked ones yet (the phone refused to write): it is still here.
    if (state.status === "signedOut" && state.setAside) ids.add(state.setAside);
    return ids;
  });
}
