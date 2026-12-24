import type { Account } from "#/features/session/account";
import lifecycles from "#/generated/seams/lifecycle";

/**
 * Account lifecycle: what a feature owes an account when it stops being the
 * one in use on this device.
 *
 * A feature that sends anything for the account by itself (its position, a
 * push registration, uploads) default-exports its hooks from
 * `src/features/<area>/lifecycle.ts`:
 *
 *   export default {
 *     beforeLeave: ({ sessionId }) => leavePush(sessionId),
 *     beforeEnd: () => clearUnusedWebData(),
 *   } satisfies AccountLifecycle;
 *
 * `features/session/session.ts` runs them; nothing registers at run time, so
 * a hook cannot be missing because a component was not mounted yet.
 */
export interface AccountLifecycle {
  /**
   * The account in use is about to leave: a sign-out, a switch that went
   * through, or another account being added beside it. Its session still
   * works, and `account.api` is the object that speaks for it — the active
   * one may be someone else's by the time an await returns. Stop sending for
   * it and tell the server. The hooks of all features run together and each
   * gets `LEAVE_TIMEOUT_MS`; the account leaves when they are done, failed
   * or late, so what must reach the server is remembered as owed first and
   * retried when that account is back (or `giveUpForParked`).
   */
  beforeLeave?(account: Account): Promise<void> | void;
  /**
   * A session that left this device (signed out offline, or found from a
   * previous install) is about to be ended on the server: let go of what the
   * device holds of it. Nothing can be asked of the server for it any more;
   * what it left there ends with it. Throwing keeps the session aside, and
   * all of this runs again at the next start.
   */
  beforeEnd?(): Promise<unknown>;
  /**
   * Nobody is in use on this device: a start that signed nobody in, or the last account left. The
   * accounts set aside are still on it, and what the feature owes the server for one is tried
   * here (`giveUpForParked`); with an account in use the feature does so in the signed-in tree.
   */
  whileNobodyIn?(): Promise<void>;
  /**
   * The account has left: what the feature holds of it in memory (stores
   * outside the signed-in tree, a sheet about to open) is dropped, before the
   * next account's screens mount. Runs on every switch, added account and
   * sign-out; the tree's own state goes with the tree.
   */
  forget?(): void;
  /**
   * What the feature keeps on the device for each account, as its secret talks: all that is not of
   * `sessionIds` goes, the sessions this device holds (the one in use and those set aside). Asked at
   * a start and whenever a session left: signed out, ended by the server, taken off the device. A
   * switch takes none away.
   */
  keepOnly?(sessionIds: ReadonlySet<string>): Promise<void> | void;
  /**
   * Secure-storage entries the feature keeps for this device's accounts
   * (an unanswered gift). The first launch of an install forgets them with
   * the accounts: the iOS keychain outlives an uninstall. A function when their names depend on
   * the accounts.
   */
  secureKeys?: readonly string[] | (() => Promise<readonly string[]>);
}

const LIFECYCLES: AccountLifecycle[] = lifecycles;

export const LEAVE_TIMEOUT_MS = 3000;

/** Every feature's `secureKeys`, for the first-launch wipe. */
export async function featureSecureKeys(lifecycles = LIFECYCLES): Promise<string[]> {
  const keys = await Promise.all(
    lifecycles.map(({ secureKeys }) =>
      typeof secureKeys === "function" ? secureKeys() : (secureKeys ?? []),
    ),
  );
  return keys.flat();
}

/** Every feature gets its moment before `account` leaves; one that fails or hangs is left behind. */
export async function runBeforeLeave(account: Account, lifecycles = LIFECYCLES): Promise<void> {
  const run = (hook: NonNullable<AccountLifecycle["beforeLeave"]>) =>
    new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, LEAVE_TIMEOUT_MS);
      const done = () => {
        clearTimeout(timer);
        resolve();
      };
      try {
        Promise.resolve(hook(account)).then(done, done);
      } catch {
        done();
      }
    });
  await Promise.all(
    lifecycles.flatMap(({ beforeLeave }) => (beforeLeave ? [run(beforeLeave)] : [])),
  );
}

/** Drops what every feature held of the account that left; one that fails does not stop the others. */
export function runForget(lifecycles = LIFECYCLES): void {
  for (const { forget } of lifecycles) {
    try {
      forget?.();
    } catch (error) {
      console.error("lifecycle: forgetting an account failed", error);
    }
  }
}

/** Removes what the features keep for accounts this device no longer holds; a failure waits for the next start. */
export async function runKeepOnly(
  sessionIds: ReadonlySet<string>,
  lifecycles = LIFECYCLES,
): Promise<void> {
  await Promise.all(
    lifecycles.map(async ({ keepOnly }) => {
      try {
        await keepOnly?.(sessionIds);
      } catch (error) {
        console.error("lifecycle: removing what was kept failed", error);
      }
    }),
  );
}

/** With nobody in use the features settle what they owe for the accounts set aside; one that fails stops no other. */
export async function runWhileNobodyIn(lifecycles = LIFECYCLES): Promise<void> {
  await Promise.allSettled(lifecycles.map(async ({ whileNobodyIn }) => whileNobodyIn?.()));
}

/** What the features let go of a departed session; the first failure stops it from being ended. */
export async function runBeforeEnd(lifecycles = LIFECYCLES): Promise<void> {
  for (const { beforeEnd } of lifecycles) await beforeEnd?.();
}
