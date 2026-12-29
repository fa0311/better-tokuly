import type { DeviceStore } from "./store";

/**
 * A secret-talk store in IndexedDB: one database per account on this browser,
 * so a reload keeps every key and everything already read. Signing out
 * deletes it (`deleteSecretDatabases`): the server forgets the session's
 * device at the same time, so nothing in it could be used again.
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

export class IdbStore implements DeviceStore {
  private readonly db: Promise<IDBDatabase>;
  /** The database could not be opened: the next try needs a new store. */
  broken = false;

  constructor(userId: string) {
    this.db = open(`${PREFIX}${userId}`);
    // A database that cannot open fails each use; `SecretTalks` makes a new store next time.
    this.db.catch(() => {
      this.broken = true;
    });
  }

  async get<T>(key: string): Promise<T | undefined> {
    const db = await this.db;
    return request(db.transaction(STORE).objectStore(STORE).get(key)) as Promise<T | undefined>;
  }

  async list<T>(prefix: string): Promise<Array<[string, T]>> {
    const db = await this.db;
    const range = IDBKeyRange.bound(prefix, `${prefix}￿`);
    const store = db.transaction(STORE).objectStore(STORE);
    const [keys, values] = await Promise.all([
      request(store.getAllKeys(range)),
      request(store.getAll(range)),
    ]);
    return keys.map((key, i) => [String(key), values[i] as T]);
  }

  async keys(prefix: string): Promise<string[]> {
    const db = await this.db;
    const range = IDBKeyRange.bound(prefix, `${prefix}\uffff`);
    return (await request(db.transaction(STORE).objectStore(STORE).getAllKeys(range))).map(String);
  }

  async write(puts: Array<[string, unknown]>, deletes: string[] = []): Promise<void> {
    const db = await this.db;
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    for (const key of deletes) store.delete(key);
    for (const [key, value] of puts) store.put(value, key);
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

/**
 * Whether an account has a database here, which its first secret talk opened in this browser made; none
 * is made by asking. Rejects where the browser does not say.
 */
export function hasSecretDatabase(userId: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(`${PREFIX}${userId}`);
    let missing = false;
    req.onupgradeneeded = () => {
      missing = true;
      req.transaction?.abort();
    };
    req.onsuccess = () => {
      req.result.close();
      resolve(true);
    };
    req.onerror = () => (missing ? resolve(false) : reject(req.error));
  });
}

/** Deletes every account's secret-talk database on this browser. */
export async function deleteSecretDatabases(): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const names = indexedDB.databases
    ? (await indexedDB.databases())
        .map((db) => db.name ?? "")
        .filter((name) => name.startsWith(PREFIX))
    : [];
  await Promise.all(
    names.map(
      (name) =>
        new Promise<void>((resolve) => {
          const req = indexedDB.deleteDatabase(name);
          req.onsuccess = () => resolve();
          req.onerror = () => resolve();
          req.onblocked = () => resolve();
        }),
    ),
  );
}
