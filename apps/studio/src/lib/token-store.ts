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
  /** Whether what the keychain is asked for is a session that was left: to end it, not to go on with it. */
  readonly leaving: boolean;
  /** Told when `patience` changed; returns what ends it. */
  subscribe(listener: () => void): () => void;
  /**
   * The person signs in anew: the next token kept is a session of its own, not the one before
   * renewed. Whatever the keychain holds until then is a session they left.
   */
  startAnew(): void;
}

/**
 * A refresh-token store in front of the OS keychain that never loses the
 * session over the keychain: the token is also held in memory (always the
 * newest one, refresh tokens rotate), so a keychain that cannot be reached
 * (a Linux desktop without a Secret Service) leaves the person signed in for
 * this run, just not remembered for the next. `onUnavailable` is told the
 * first time a token could not be kept. Nothing ever falls back to a file.
 *
 * **What the keychain holds is started with only when it is the session the
 * studio last had.** When it is not (signed out, signed in anew, or a renewed
 * token that could not be kept) that is noted in `outdated`, which outlives the
 * run. Such an entry is a session somebody left: `end` ends it on the server and
 * then it is deleted, as soon as the keychain gives it out, at the next start at
 * the latest. While the server has not answered, the entry stays, unused, and
 * nothing is written over it: it is tried again with the next token to keep, and
 * at the next start. One the person does not let the keychain give out cannot be
 * ended from here; it is only deleted.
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
  outdated: Mark,
  end: (refreshToken: string) => Promise<boolean>,
): PatientStore {
  let patience: KeychainPatience = "quiet";
  const listeners = new Set<() => void>();
  const become = (next: KeychainPatience) => {
    if (patience === next) return;
    patience = next;
    for (const listener of listeners) listener();
  };
  let held: string | null = null;
  /** What the keychain holds, as far as this run knows; `undefined` until it said so. */
  let entry: string | null | undefined;
  /** What it holds is a session that was left, not an older token of this one. */
  let left = outdated.read();
  /** Counts the times the person signed in anew: a token kept before the last one is of a session left. */
  let signIns = 0;
  /** It was asked for in this run and not given: it is not asked for again. */
  let refused = false;
  let told = false;

  let last: Promise<unknown> = Promise.resolve();
  const inTurn = <T>(job: () => Promise<T>): Promise<T> => {
    const mine = last.then(job, job);
    last = mine;
    return mine;
  };
  /** One call of the keychain, by a job whose turn it is. */
  const ask = async <T>(call: () => Promise<T>): Promise<T> => {
    const timer = setTimeout(() => become("waiting"), KEYCHAIN_MOMENT_MS);
    try {
      return await call();
    } finally {
      clearTimeout(timer);
      if (patience === "waiting") become("answered");
    }
  };
  const read = async () => {
    if (entry !== undefined || refused) return;
    try {
      entry = await ask(() => keychain.get());
    } catch {
      refused = true;
    }
  };
  const remove = async () => {
    if (entry === null) return;
    await ask(() => keychain.clear());
    entry = null;
  };
  /** Ends the session that was left and deletes its entry; false while either is still owed. */
  const leave = async (): Promise<{ ended: boolean; deleted: boolean }> => {
    await read();
    if (entry && !(await end(entry))) return { ended: false, deleted: false };
    try {
      await remove();
      left = false;
      return { ended: true, deleted: true };
    } catch {
      return { ended: true, deleted: false };
    }
  };

  /** Keeps `token`, which is of the session there was after `signIn` sign-ins. */
  const keep = async (token: string, signIn: number) => {
    try {
      if (left && !(await leave()).ended) throw new Error("the session before is not ended yet");
      await ask(() => keychain.set(token));
      entry = token;
      left = signIn !== signIns;
      // The keychain holds this session now. Unless signing out was asked while it was busy with
      // this write: that delete is still owed.
      if (held === token) outdated.write(false);
    } catch {
      outdated.write(true);
      if (told) return;
      told = true;
      onUnavailable();
    }
  };
  const forget = async () => {
    try {
      if (left) {
        if (!(await leave()).deleted) return;
      } else await remove();
      // Signed in anew since: whether the keychain has that is for its own turn to say.
      if (held === null) outdated.write(false);
    } catch {
      // Out of reach: it stays noted, and is what was left from now on.
      left = true;
    }
  };

  return {
    get patience() {
      return patience;
    },
    get leaving() {
      return left;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    startAnew() {
      signIns++;
      left = true;
      outdated.write(true);
    },
    async get() {
      if (held) return held;
      if (left) {
        // Nothing to go on with: the person need not wait for the end of what they left.
        await forAMoment(inTurn(forget));
        return held;
      }
      return inTurn(async () => {
        await read();
        // Signed in anew while the keychain was asking: that is the session now, whatever it says.
        return held ?? (left ? null : (entry ?? null));
      });
    },
    async set(token) {
      held = token;
      const signIn = signIns;
      // Not kept while the system asks: until it is, what the keychain holds is not this token.
      if (!(await forAMoment(inTurn(() => keep(token, signIn))))) outdated.write(true);
    },
    async clear() {
      held = null;
      outdated.write(true);
      await forAMoment(inTurn(forget));
    },
  };
}

/**
 * Waits for `work`, which never rejects, but no longer than `KEYCHAIN_MOMENT_MS`; it goes on all the
 * same. Whether it was over by then.
 */
async function forAMoment(work: Promise<unknown>): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const moment = new Promise<false>((resolve) => {
    timer = setTimeout(() => resolve(false), KEYCHAIN_MOMENT_MS);
  });
  const over = await Promise.race([work.then(() => true as const), moment]);
  clearTimeout(timer);
  return over;
}
