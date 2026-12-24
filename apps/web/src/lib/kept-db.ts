import { API_MAJOR } from "@tokuly/api/version";
import { type DBSchema, type IDBPDatabase, openDB } from "idb";

/**
 * The browser's IndexedDB for what is kept of the account signed in (`#/stores/kept`). The page
 * writes it; the service worker only asks whether an account is kept (`sw/app-shell.ts`).
 *
 * It holds at most one account's data, and both records carry its session: `active` is who it is,
 * `queries` the last lists. Whoever writes looks at `active` in the same transaction, so nothing
 * of an account comes back after it left, also not from another tab.
 *
 * Both records hold messages of the API, so the database's version is the API's MAJOR: a page of
 * another one starts with nothing kept.
 */
export interface KeptRecord {
  sessionId: string;
  /** As `toKeptText` writes it. */
  text: string;
}

interface KeptSchema extends DBSchema {
  kept: { key: "active" | "queries"; value: KeptRecord };
}

export const KEPT_DB = "tokuly-kept";

let opening: Promise<IDBPDatabase<KeptSchema>> | undefined;

const forget = () => {
  opening = undefined;
};

// Async: without any storage `openDB` throws where it is called.
const open = async () =>
  openDB<KeptSchema>(KEPT_DB, API_MAJOR, {
    upgrade: (db) => {
      if (db.objectStoreNames.contains("kept")) db.deleteObjectStore("kept");
      db.createObjectStore("kept");
    },
    // Another tab removes or upgrades it: this one lets go and opens it again when needed.
    blocking: (_current, _next, event) => {
      (event.target as IDBDatabase).close();
      forget();
    },
    terminated: forget,
  });

/** The database, opened once. Rejects where the browser gives no storage; the next call tries again. */
export function keptDb(): Promise<IDBPDatabase<KeptSchema>> {
  if (!opening) {
    opening = open();
    opening.catch(forget);
  }
  return opening;
}

/** Storage that does not answer by then (Safari's has hung) is as good as none. */
const READ_WAIT_MS = 1_000;

/** What `read` brings, or `undefined` when the storage fails or does not answer in time. */
export function inTime<T>(read: Promise<T>): Promise<T | undefined> {
  return Promise.race([
    read.catch(() => undefined),
    new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), READ_WAIT_MS)),
  ]);
}

/** Whether an account is kept: the app can open without a connection. */
export async function accountIsKept(): Promise<boolean> {
  return (await inTime(keptDb().then((db) => db.getKey("kept", "active")))) !== undefined;
}
