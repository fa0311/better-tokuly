import type { Api } from "@tokuly/api";
import { api } from "#/lib/api";
import { useSessionStore } from "./store";
import { parkedTokens } from "./vault";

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
 * One write as the account signed in now (`send` is called at once, before
 * any await, so `api()` in it is that account's). Its answer — or its
 * refusal — belongs to that account: once another one took over it is
 * `undefined`, so nothing of it is shown under the next account (README,
 * "Accounts"). `send` may use the account's own captured API object.
 */
export async function asAccount<T>(send: (account: Account) => Promise<T>): Promise<T | undefined> {
  const account = currentAccount();
  if (!account) return undefined;
  try {
    const answer = await send(account);
    return isActive(account) ? answer : undefined;
  } catch (error) {
    if (isActive(account)) throw error;
    return undefined;
  }
}

/**
 * The sessions this device holds: the one in use and the parked ones. What a
 * feature keeps here for a session that is not among them can go.
 */
export async function accountsOnDevice(): Promise<Set<string>> {
  const { state } = useSessionStore.getState();
  const ids = new Set(Object.keys(await parkedTokens()));
  if (state.status === "signedIn") ids.add(state.sessionId);
  return ids;
}
