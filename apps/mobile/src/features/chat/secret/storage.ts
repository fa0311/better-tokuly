import { fromKeptText, toKeptText } from "@tokuly/core/query";
import type { SqlDatabase, SqlStoreOptions } from "@tokuly/secret-talk/sql";
import { getRandomBytesAsync } from "expo-crypto";
import { Directory, Paths } from "expo-file-system";
import { type Account, ensureActive } from "#/features/session/account";
import { readSecure, writeSecure } from "#/platform/secure-storage";

/**
 * Where this phone keeps the secret talks of the account in use, and of no other one:
 *
 * - in the secure storage (Keystore, Keychain) the device's signing key and the key of the
 *   database, with the session they are of;
 * - in the app's own storage an SQLite database, encrypted as a whole with that key by SQLCipher
 *   (`expo-sqlite` is built with it, `app.config.ts`): group states, KeyPackages' private parts,
 *   what was read.
 *
 * All of it goes when the account signs out, is set aside for another one or is ended by the server
 * (`../lifecycle`): the account is a new device in its talks when it comes back, and what was said
 * before stays on its other devices.
 */
export const SECRET_KEYS = "tokuly.secret-talks";

const FILE = "talks.db";
const folder = () => new Directory(Paths.document, "secret-talks");

interface KeptKeys {
  sessionId: string;
  /** The database's key: 32 random bytes, in hexadecimal as SQLCipher takes a raw one. */
  database: string;
  /** This device in the talks, with its signing key; missing until it is one. */
  device?: unknown;
}

async function keptKeys(): Promise<KeptKeys | undefined> {
  const text = await readSecure(SECRET_KEYS);
  const kept = text ? (fromKeptText(text) as Partial<KeptKeys> | undefined) : undefined;
  return typeof kept?.sessionId === "string" && typeof kept.database === "string"
    ? (kept as KeptKeys)
    : undefined;
}

/** Opening and removing take turns, so nothing is deleted while it is being made. */
let turn: Promise<unknown> = Promise.resolve();

function inTurn<T>(work: () => Promise<T>): Promise<T> {
  const next = turn.then(work);
  turn = next.catch(() => {});
  return next;
}

/** The keys first: without them the database says nothing, whatever becomes of its file. */
async function remove(): Promise<void> {
  await writeSecure(SECRET_KEYS, null);
  const directory = folder();
  if (directory.exists) directory.delete();
}

/** Removes what is kept, unless it is of `sessionId` (the account in use). Close the talks first. */
export function removeSecretTalks(sessionId?: string): Promise<void> {
  return inTurn(async () => {
    if (sessionId && (await keptKeys())?.sessionId === sessionId) return;
    await remove();
  });
}

async function openDatabase(key: string): Promise<SqlDatabase> {
  const { openDatabaseAsync } = await import("expo-sqlite");
  const directory = folder();
  if (!directory.exists) directory.create({ intermediates: true, idempotent: true });
  const db = await openDatabaseAsync(FILE, undefined, directory.uri);
  // An SQLite without SQLCipher takes the key without a word and writes everything in the clear.
  const cipher = await db.getFirstAsync("PRAGMA cipher_version");
  if (!cipher) {
    await db.closeAsync();
    throw new Error("this build's SQLite has no SQLCipher");
  }
  await db.execAsync(`PRAGMA key = "x'${key}'"`);
  return {
    run: (sql) => db.execAsync(sql),
    all: <Row>(sql: string, values: string[]) => db.getAllAsync<Row>(sql, values),
    write: (statements) =>
      db.withTransactionAsync(async () => {
        for (const [sql, values] of statements) await db.runAsync(sql, values);
      }),
    close: () => db.closeAsync(),
  };
}

const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

/** The store of `account`; what was another account's, or lost its keys, is removed first. */
export function storageOf(account: Account): SqlStoreOptions {
  const { sessionId } = account;
  let keys: KeptKeys;
  return {
    open: () =>
      inTurn(async () => {
        ensureActive(account);
        const kept = await keptKeys();
        if (kept?.sessionId === sessionId) keys = kept;
        else {
          await remove();
          keys = { sessionId, database: hex(await getRandomBytesAsync(32)) };
          ensureActive(account);
          await writeSecure(SECRET_KEYS, toKeptText(keys));
        }
        return { db: await openDatabase(keys.database), device: keys.device };
      }),
    saveDevice: async (device) => {
      keys = { ...keys, device };
      await writeSecure(SECRET_KEYS, toKeptText(keys));
    },
  };
}
