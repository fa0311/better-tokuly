import { fromKeptText, toKeptText } from "@tokuly/core/query";
import type { FileShelf, SqlDatabase, SqlStoreOptions } from "@tokuly/secret-talk/sql";
import { getRandomBytesAsync, randomUUID } from "expo-crypto";
import { Directory, File, Paths } from "expo-file-system";
import * as v from "valibot";
import { type Account, ensureActive } from "#/features/session/account";
import { SERVER_URL, serverScope } from "#/lib/config";
import { readJson, readSecure, writeJson, writeSecure } from "#/platform/secure-storage";
import { DiskFile } from "./disk-file";

/**
 * Where this phone keeps the secret talks of its accounts, the one in use and those set aside: a store
 * for each session, named by its server and its ID, with keys of its own.
 *
 * - In the secure storage (Keystore, Keychain) the device's signing key and the key of the database.
 * - In the app's own storage an SQLite database, encrypted as a whole with that key by SQLCipher
 *   (`expo-sqlite` is built with it, `app.config.ts`): group states, KeyPackages' private parts,
 *   what was read.
 * - Beside it the files that were read, as the server had them: encrypted, each with the key that its
 *   message has.
 *
 * Only the account in use opens its store, and no other one's. When a store goes is decided in
 * `./talk` (`forgetSecretTalks`).
 */
const ENTRY = "tokuly.secret-talks";
/** The names of the stores there are: the secure storage cannot be listed. */
const NAMES = ENTRY;
const FILE = "talks.db";

const SERVER = `${serverScope(SERVER_URL)}.`;
const nameOf = (sessionId: string) => SERVER + sessionId;
const entryOf = (name: string) => `${ENTRY}.${name}`;
const root = () => new Directory(Paths.document, "secret-talks");
const folderOf = (name: string) => new Directory(root(), name);

interface KeptKeys {
  /** The database's key: 32 random bytes, in hexadecimal as SQLCipher takes a raw one. */
  database: string;
  /** This device in the talks, with its signing key; missing until it is one. */
  device?: unknown;
}

const storeNames = () => readJson(NAMES, v.array(v.string()), []);

async function keptKeys(name: string): Promise<KeptKeys | undefined> {
  const text = await readSecure(entryOf(name));
  const kept = text ? (fromKeptText(text) as Partial<KeptKeys> | undefined) : undefined;
  return typeof kept?.database === "string" ? (kept as KeptKeys) : undefined;
}

/** Opening, saving and removing take turns, so nothing is deleted while it is being made. */
let turn: Promise<unknown> = Promise.resolve();

function inTurn<T>(work: () => Promise<T>): Promise<T> {
  const next = turn.then(work);
  turn = next.catch(() => {});
  return next;
}

/** The keys first: without them the database says nothing, whatever becomes of its file. */
async function remove(name: string): Promise<void> {
  await writeSecure(entryOf(name), null);
  const folder = folderOf(name);
  if (folder.exists) folder.delete();
}

/**
 * Removes this server's stores of the sessions `keep` says no to; close theirs first. The stores of
 * other servers wait for the app to come back to them, as their accounts do.
 */
export function removeSecretTalks(keep: (sessionId: string) => boolean): Promise<void> {
  return inTurn(async () => {
    const goes = (name: string) => name.startsWith(SERVER) && !keep(name.slice(SERVER.length));
    const names = await storeNames();
    const folders = root().exists ? root().list() : [];
    for (const name of new Set([...names, ...folders.map((folder) => folder.name)].filter(goes)))
      await remove(name);
    if (names.some(goes))
      await writeJson(
        NAMES,
        names.filter((name) => !goes(name)),
      );
  });
}

/** The secure-storage entries of every store of every server, for the first launch of an install. */
export async function secretTalkEntries(): Promise<string[]> {
  return [NAMES, ...(await storeNames()).map(entryOf)];
}

async function openDatabase(name: string, key: string): Promise<SqlDatabase> {
  const { openDatabaseAsync } = await import("expo-sqlite");
  const directory = folderOf(name);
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

function shelfOf(name: string): FileShelf {
  const folder = new Directory(folderOf(name), "files");
  return {
    add(file) {
      if (!folder.exists) folder.create({ intermediates: true, idempotent: true });
      const id = randomUUID();
      // The object that moves a file follows it, and what is on its way keeps its own place.
      new File((file as DiskFile).uri).moveSync(new File(folder, id));
      return id;
    },
    get: (id) => new DiskFile(new File(folder, id).uri),
    remove(id) {
      const file = new File(folder, id);
      if (file.exists) file.delete();
    },
    names: () => (folder.exists ? folder.list().map((file) => file.name) : []),
  };
}

const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

/** The store of `account`, while it is the one in use; a database that lost its keys is removed first. */
export function storageOf(account: Account): SqlStoreOptions {
  const name = nameOf(account.sessionId);
  return {
    open: () =>
      inTurn(async () => {
        ensureActive(account);
        let keys = await keptKeys(name);
        if (!keys) {
          await remove(name);
          keys = { database: hex(await getRandomBytesAsync(32)) };
          ensureActive(account);
          // Named before it is made: a store nobody knows of would never be removed.
          const names = await storeNames();
          if (!names.includes(name)) await writeJson(NAMES, [...names, name]);
          await writeSecure(entryOf(name), toKeptText(keys));
        }
        ensureActive(account);
        return {
          db: await openDatabase(name, keys.database),
          shelf: shelfOf(name),
          device: keys.device,
        };
      }),
    saveDevice: (device) =>
      inTurn(async () => {
        const keys = await keptKeys(name);
        if (!keys) throw new Error("the account's secret talks were removed");
        await writeSecure(entryOf(name), toKeptText({ ...keys, device }));
      }),
  };
}
