import type { QueryClient } from "@tanstack/react-query";
import type { RememberedAccount, SessionState } from "@tokuly/api";
import { fromKeptText, type Keeping, keepQueries, toKeptText } from "@tokuly/core/query";
import { type IDBPDatabase, openDB } from "idb";

/**
 * What this browser keeps of the accounts signed in here, so that a start shows what was last
 * seen before the network answers, and at all without one (the installed app opened offline),
 * as the phone app does (`apps/mobile/src/features/session/kept.ts`):
 *
 * - who is signed in (`active`: the account as the server last described it), for
 *   `Session.restore` to start as when the server cannot be reached;
 * - each account's last lists (`<session>`: the queries `@tokuly/core/query` names, shortened),
 *   put back into the query cache before the app's screens draw (`KeptQueries` in `_app`).
 *
 * One IndexedDB database, `tokuly.kept`, through `idb`. An account's copy is its own: another
 * account never reads it (the key is the session), and it is removed when the account signs
 * out here or is signed out by the server, with every copy when every account of this browser
 * signs out, and at a start online when its session is no longer one of this browser's. A copy
 * a week old is not shown (`KEPT_MAX_AGE_MS`).
 *
 * IndexedDB may not answer (a profile on a broken disk, a database held by a tab running older
 * code): nothing waits on it longer than a moment, a read then finds nothing and a write is
 * dropped. Losing a copy costs a spinner, never data.
 */

const DB_NAME = "tokuly.kept";
const STORE = "copies";
const ACTIVE = "active";
/** How long the database gets to open, and a read to finish. */
const WAIT_MS = 1_500;

let database: Promise<IDBPDatabase> | undefined;

function open(): Promise<IDBPDatabase> {
  if (typeof indexedDB === "undefined") return Promise.reject(new Error("no IndexedDB"));
  database ??= openDB(DB_NAME, 1, {
    upgrade: (db) => void db.createObjectStore(STORE),
    // Another tab runs newer code that changes the database: this one lets go.
    blocking: () => {
      void database?.then((db) => db.close());
      database = undefined;
    },
    terminated: () => {
      database = undefined;
    },
  }).catch((error: unknown) => {
    database = undefined;
    throw error;
  });
  return database;
}

function inTime<T>(work: Promise<T>): Promise<T | undefined> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<undefined>((resolve) => {
    timer = setTimeout(() => resolve(undefined), WAIT_MS);
  });
  return Promise.race([work.catch(() => undefined), late]).finally(() => clearTimeout(timer));
}

async function read(key: string): Promise<string | null> {
  const text = await inTime(open().then((db) => db.get(STORE, key) as Promise<unknown>));
  return typeof text === "string" ? text : null;
}

function write(key: string, text: string): void {
  void open()
    .then((db) => db.put(STORE, text, key))
    .catch(() => {});
}

function remove(key: string): Promise<void> {
  return open()
    .then((db) => db.delete(STORE, key))
    .catch(() => {});
}

/** The session whose copy may be written: the one signed in in this tab now. */
let active: string | null = null;

/**
 * Follows the session (`stores/session.ts`, every state it goes through): signed in, who it is
 * is kept; signed out after that (here, or by the server), what was kept of the account goes.
 * An account only set aside (a switch reloads the page) never passes through "signed out" here:
 * its copy waits for it.
 */
export function rememberSession(state: SessionState): void {
  if (state.status === "signedIn") {
    active = state.sessionId;
    write(ACTIVE, toKeptText({ me: state.me, sessionId: state.sessionId }));
  } else if (state.status === "signedOut") {
    if (active) void remove(active);
    active = null;
    void remove(ACTIVE);
  } else {
    active = null;
  }
}

/** Who was signed in when this browser last had the app open, for a start the server cannot answer. */
export async function rememberedAccount(): Promise<RememberedAccount | undefined> {
  const text = await read(ACTIVE);
  const kept = text ? (fromKeptText(text) as Partial<RememberedAccount> | undefined) : undefined;
  if (!kept || typeof kept.sessionId !== "string" || !kept.sessionId || !kept.me?.user?.id)
    return undefined;
  return { me: kept.me, sessionId: kept.sessionId };
}

/** Every account of this browser signed out: every copy goes. */
export async function forgetAllKept(): Promise<void> {
  active = null;
  await open()
    .then((db) => db.clear(STORE))
    .catch(() => {});
}

/**
 * At a start online: removes the copies of sessions that are no longer this browser's
 * (`sessionIds`: the active one and the ones set aside, as the server lists them).
 */
export async function sweepKept(sessionIds: ReadonlySet<string>): Promise<void> {
  const keys = await inTime(open().then((db) => db.getAllKeys(STORE)));
  for (const key of keys ?? [])
    if (typeof key === "string" && key !== ACTIVE && !sessionIds.has(key)) await remove(key);
}

/**
 * Keeps `queryClient` in this browser for the signed-in account (`@tokuly/core/query`'s
 * `keepQueries`): what was kept is put back first, then every change is written a little later,
 * and at once when the page is hidden or closed.
 */
export function keepAccountQueries(
  queryClient: QueryClient,
  account: { sessionId: string; handle: string },
): Keeping {
  const key = account.sessionId;
  return keepQueries(queryClient, account, {
    read: () => read(key),
    write: (text) => write(key, text),
    remove: () => void remove(key),
    mayWrite: () => active === key,
    onLeave(flush) {
      const hidden = () => {
        if (document.visibilityState === "hidden") flush();
      };
      document.addEventListener("visibilitychange", hidden);
      window.addEventListener("pagehide", flush);
      return () => {
        document.removeEventListener("visibilitychange", hidden);
        window.removeEventListener("pagehide", flush);
      };
    },
  });
}
