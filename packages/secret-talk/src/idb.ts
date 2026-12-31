import { K } from "./keys";
import type { DeviceStore } from "./store";

/**
 * A secret-talk store in IndexedDB: one database per account on this browser,
 * so a reload keeps every key and everything already read. It goes with the
 * session (`deleteStores`): the server forgets the session's device at the
 * same time, so nothing in it could be used again.
 */
const PREFIX = "tokuly-secret-";
const STORE = "kv";

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function open(name: string): Promise<IDBDatabase> {
  const req = indexedDB.open(name, 1);
  req.onupgradeneeded = () => req.result.createObjectStore(STORE);
  return request(req);
}

/** Whether the database takes a `Blob`. Asked with one that is taken back at once. */
async function takesBlobs(db: IDBDatabase): Promise<boolean> {
  const tx = db.transaction(STORE, "readwrite");
  try {
    await request(tx.objectStore(STORE).put(new Blob(["."]), "."));
    tx.abort();
    return true;
  } catch {
    return false;
  }
}

/** A file as it was given to `write`. Nothing else is kept as a bare `ArrayBuffer`. */
const asGiven = (value: unknown) => (value instanceof ArrayBuffer ? new Blob([value]) : value);

/**
 * A file is kept as the `Blob` it is, on the disk. A private window of Safari has no disk for its databases
 * and refuses a `Blob` in one, and the whole write with it: there the file is kept as its bytes.
 */
export class IdbStore implements DeviceStore {
  private readonly db: Promise<IDBDatabase>;
  /** The database could not be opened: the next try needs a new store. */
  broken = false;
  private blobs: Promise<boolean> | undefined;

  constructor(userId: string) {
    this.db = open(`${PREFIX}${userId}`);
    // Another page deletes it, as its session is over: this one lets go, or the deletion would wait for it.
    this.db.then(
      (db) => {
        db.onversionchange = () => {
          this.broken = true;
          db.close();
        };
      },
      () => {},
    );
    // A database that cannot open fails each use; `SecretTalks` makes a new store next time.
    this.db.catch(() => {
      this.broken = true;
    });
  }

  async get<T>(key: string): Promise<T | undefined> {
    const db = await this.db;
    return asGiven(await request(db.transaction(STORE).objectStore(STORE).get(key))) as
      | T
      | undefined;
  }

  async list<T>(prefix: string): Promise<Array<[string, T]>> {
    const db = await this.db;
    const range = IDBKeyRange.bound(prefix, `${prefix}￿`);
    const store = db.transaction(STORE).objectStore(STORE);
    const [keys, values] = await Promise.all([
      request(store.getAllKeys(range)),
      request(store.getAll(range)),
    ]);
    return keys.map((key, i) => [String(key), asGiven(values[i]) as T]);
  }

  async keys(prefix: string): Promise<string[]> {
    const db = await this.db;
    const range = IDBKeyRange.bound(prefix, `${prefix}\uffff`);
    return (await request(db.transaction(STORE).objectStore(STORE).getAllKeys(range))).map(String);
  }

  async write(puts: Array<[string, unknown]>, deletes: string[] = []): Promise<void> {
    const db = await this.db;
    const values = await Promise.all(
      puts.map(async ([, value]) => {
        if (!(value instanceof Blob)) return value;
        this.blobs ??= takesBlobs(db);
        return (await this.blobs) ? value : value.arrayBuffer();
      }),
    );
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    for (const key of deletes) store.delete(key);
    for (const [index, [key]] of puts.entries()) store.put(values[index], key);
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  }

  async close(): Promise<void> {
    try {
      (await this.db).close();
    } catch {
      // Never opened: nothing to close.
    }
  }
}

/** An account's database, `undefined` where it has none here; none is made by asking. Rejects where the browser does not say. */
function openHeld(userId: string): Promise<IDBDatabase | undefined> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(`${PREFIX}${userId}`);
    let missing = false;
    req.onupgradeneeded = () => {
      missing = true;
      req.transaction?.abort();
    };
    req.onsuccess = () => {
      // Deleted by another page meanwhile: this one does not hold it up.
      req.result.onversionchange = () => req.result.close();
      resolve(req.result);
    };
    req.onerror = () => (missing ? resolve(undefined) : reject(req.error));
  });
}

/**
 * The secret talks an account has anything of in this browser: each entry's name holds its talk's ID (`K`).
 * `undefined` where the account has no database here, which its first secret talk opened in this browser
 * makes. Rejects where the browser does not say.
 */
export async function secretTalksHere(userId: string): Promise<ReadonlySet<string> | undefined> {
  const db = await openHeld(userId);
  if (!db) return undefined;
  try {
    const names = await request(db.transaction(STORE).objectStore(STORE).getAllKeys());
    return new Set(names.flatMap((name) => String(name).split("/")[1] ?? []));
  } finally {
    db.close();
  }
}

/** Whose database it is, and the session its device goes with; none for one a version up to 0.3.0-rc.11 made. */
export interface HeldStore {
  userId: string;
  session: string | undefined;
}

/** The database of an account in this browser. */
export async function heldStore(userId: string): Promise<HeldStore | undefined> {
  const db = await openHeld(userId);
  if (!db) return undefined;
  try {
    const device = await request<{ session?: string } | undefined>(
      db.transaction(STORE).objectStore(STORE).get(K.device),
    );
    return { userId, session: device?.session };
  } finally {
    db.close();
  }
}

/** The accounts with a database in this browser. (Firefox names them since 126, Chrome 72, Safari 14; an older one, none.) */
async function accountsHere(): Promise<string[]> {
  if (typeof indexedDB === "undefined" || !indexedDB.databases) return [];
  return (await indexedDB.databases()).flatMap(({ name }) =>
    name?.startsWith(PREFIX) ? [name.slice(PREFIX.length)] : [],
  );
}

/** Every account's database in this browser. */
export async function heldStores(): Promise<HeldStore[]> {
  const held = await Promise.all((await accountsHere()).map(heldStore));
  return held.filter((store) => store !== undefined);
}

/** Deletes an account's database; without `userId`, that of every account in this browser. */
export async function deleteStores(userId?: string): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  await Promise.all(
    (userId ? [userId] : await accountsHere()).map(
      (account) =>
        new Promise<void>((resolve) => {
          const req = indexedDB.deleteDatabase(`${PREFIX}${account}`);
          req.onsuccess = () => resolve();
          req.onerror = () => resolve();
          req.onblocked = () => resolve();
        }),
    ),
  );
}
