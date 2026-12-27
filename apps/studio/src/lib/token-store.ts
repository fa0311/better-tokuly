import type { RefreshTokenStore } from "@tokuly/api";

/** A yes/no that outlives the app (the webview's storage): never a secret. */
export interface Mark {
  read(): boolean;
  write(on: boolean): void;
}

/** How long the keychain may take before it counts as waiting for the person. It answers in milliseconds. */
export const KEYCHAIN_MOMENT_MS = 1_500;

/**
 * Whether the keychain has kept the person waiting: not in this run (`quiet`), right now
 * (`waiting`: the system asks them something first), or it did and has answered (`answered`).
 */
export type KeychainPatience = "quiet" | "waiting" | "answered";

export interface PatientStore extends RefreshTokenStore {
  readonly patience: KeychainPatience;
  /** Told when `patience` changed; returns what ends it. */
  subscribe(listener: () => void): () => void;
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
 * by the token kept before it. Only a read is waited for as long as that takes: keeping
 * and forgetting go on behind after `KEYCHAIN_MOMENT_MS`, so that signing in again, and
 * signing out, work while the system still asks. `patience` says when it does.
 */
export function keychainWithMemory(
  keychain: RefreshTokenStore,
  onUnavailable: () => void,
  forgetting: Mark,
): PatientStore {
  let patience: KeychainPatience = "quiet";
  const listeners = new Set<() => void>();
  const become = (next: KeychainPatience) => {
    if (patience === next) return;
    patience = next;
    for (const listener of listeners) listener();
  };
  let held: string | null = null;
  let told = false;
  let last: Promise<unknown> = Promise.resolve();
  const inTurn = <T>(call: () => Promise<T>): Promise<T> => {
    const watched = async () => {
      const timer = setTimeout(() => become("waiting"), KEYCHAIN_MOMENT_MS);
      try {
        return await call();
      } finally {
        clearTimeout(timer);
        if (patience === "waiting") become("answered");
      }
    };
    const mine = last.then(watched, watched);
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
  const keep = async (token: string) => {
    try {
      await inTurn(() => keychain.set(token));
      // The keychain holds this account's token now: nothing of the one before is left to delete.
      // Unless signing out was asked while the keychain was busy with this write: that delete is still owed.
      if (held === token) forgetting.write(false);
    } catch {
      unavailable();
    }
  };
  return {
    get patience() {
      return patience;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async get() {
      if (held) return held;
      if (forgetting.read() && !(await forget())) return held;
      const kept = await inTurn(() => keychain.get()).catch(() => null);
      // Signed in again while the keychain was asking: that is the session now, whatever it says.
      return held ?? kept;
    },
    async set(token) {
      held = token;
      await forAMoment(keep(token));
    },
    async clear() {
      held = null;
      await forAMoment(forget());
    },
  };
}

/** Waits for `work`, which never rejects, but no longer than `KEYCHAIN_MOMENT_MS`; it goes on all the same. */
async function forAMoment(work: Promise<unknown>): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const moment = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, KEYCHAIN_MOMENT_MS);
  });
  await Promise.race([work, moment]);
  clearTimeout(timer);
}
