import type { RefreshTokenStore } from "@tokuly/api";

/** A yes/no that outlives the app (the webview's storage): never a secret. */
export interface Mark {
  read(): boolean;
  write(on: boolean): void;
}

/**
 * A refresh-token store in front of the OS keychain that never loses the
 * session over the keychain: the token is also held in memory (always the
 * newest one, refresh tokens rotate), so a keychain that cannot be reached
 * (a Linux desktop without a Secret Service) leaves the person signed in for
 * this run, just not remembered for the next. `onUnavailable` is told the
 * first time a write fails. Nothing ever falls back to a file.
 *
 * Signing out forgets the token everywhere it can. One the keychain could
 * not delete (it was out of reach) is noted in `forgetting`, and deleted
 * before anything is read from the keychain on the next start, so that start
 * does not sign back in as the account that signed out. Until the delete
 * works, nothing is read from there.
 *
 * The keychain does one thing at a time, in the order it was asked: macOS may
 * hold a call until the person answers, and signing out must not be overtaken
 * by the token kept before it.
 */
export function keychainWithMemory(
  keychain: RefreshTokenStore,
  onUnavailable: () => void,
  forgetting: Mark,
): RefreshTokenStore {
  let held: string | null = null;
  let told = false;
  let last: Promise<unknown> = Promise.resolve();
  const inTurn = <T>(call: () => Promise<T>): Promise<T> => {
    const mine = last.then(call, call);
    last = mine;
    return mine;
  };
  const unavailable = () => {
    if (told) return;
    told = true;
    onUnavailable();
  };
  /** Deletes the token in the keychain; false when it is out of reach (it is tried again then). */
  const forget = async () => {
    forgetting.write(true);
    try {
      await inTurn(() => keychain.clear());
      forgetting.write(false);
      return true;
    } catch {
      return false;
    }
  };
  return {
    async get() {
      if (held) return held;
      if (forgetting.read() && !(await forget())) return null;
      try {
        return await inTurn(() => keychain.get());
      } catch {
        return null;
      }
    },
    async set(token) {
      held = token;
      try {
        await inTurn(() => keychain.set(token));
        // The keychain holds this account's token now: nothing of the one before is left to delete.
        // Unless signing out was asked while the keychain was busy with this write: that delete is still owed.
        if (held === token) forgetting.write(false);
      } catch {
        unavailable();
      }
    },
    async clear() {
      held = null;
      await forget();
    },
  };
}
