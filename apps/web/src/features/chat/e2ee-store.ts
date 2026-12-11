import type { E2eeKeyStore, LocalIdentity, PreKeyRecord, SignedPreKeyRecord } from "@tokuly/e2ee";

/**
 * The `E2eeKeyStore` of the web app: one IndexedDB database per account, so
 * nothing of one account's sessions or keys can be read under another. The
 * database name carries the user id; values are structured-cloned, so
 * `Uint8Array` fields round-trip unchanged.
 */
const DB_VERSION = 1;

const STORES = {
  identity: "identity",
  signedPreKeys: "signed-prekeys",
  preKeys: "prekeys",
  sessions: "sessions",
  identities: "identities",
} as const;

function dbName(userId: string): string {
  return `tokuly-e2ee-${userId}`;
}

function openDb(userId: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName(userId), DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      for (const name of Object.values(STORES)) {
        if (!db.objectStoreNames.contains(name)) db.createObjectStore(name);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("e2ee: IndexedDB failed to open"));
  });
}

/** Forgets everything an account's encryption left in this browser. */
export function clearE2eeData(userId: string): void {
  try {
    indexedDB.deleteDatabase(dbName(userId));
  } catch {
    // No IndexedDB: nothing was stored.
  }
}

/** Every `tokuly-e2ee-*` database, whatever account it belonged to. */
export function clearAllE2eeData(): void {
  try {
    void indexedDB
      .databases()
      .then((bases) => {
        for (const base of bases) {
          if (base.name?.startsWith("tokuly-e2ee-")) indexedDB.deleteDatabase(base.name);
        }
      })
      .catch(() => {});
  } catch {
    // No IndexedDB: nothing was stored.
  }
}

export class IdbKeyStore implements E2eeKeyStore {
  private db: Promise<IDBDatabase> | undefined;

  constructor(private readonly userId: string) {}

  private open(): Promise<IDBDatabase> {
    this.db ??= openDb(this.userId);
    return this.db;
  }

  private async run<T>(
    store: string,
    mode: IDBTransactionMode,
    request: (objectStore: IDBObjectStore) => IDBRequest<T>,
  ): Promise<T | undefined> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(store, mode);
      const req = request(transaction.objectStore(store));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error(`e2ee: IndexedDB ${store} failed`));
    });
  }

  private async put<T>(store: string, key: IDBValidKey, value: T): Promise<void> {
    await this.run(store, "readwrite", (objectStore) => objectStore.put(value, key));
  }

  async getIdentity(): Promise<LocalIdentity | undefined> {
    return this.run<LocalIdentity>(STORES.identity, "readonly", (s) => s.get("local"));
  }

  async setIdentity(identity: LocalIdentity): Promise<void> {
    await this.put(STORES.identity, "local", identity);
  }

  async getSignedPreKey(id: number): Promise<SignedPreKeyRecord | undefined> {
    return this.run<SignedPreKeyRecord>(STORES.signedPreKeys, "readonly", (s) => s.get(id));
  }

  async putSignedPreKey(record: SignedPreKeyRecord): Promise<void> {
    await this.put(STORES.signedPreKeys, record.id, record);
  }

  async getPreKey(id: number): Promise<PreKeyRecord | undefined> {
    return this.run<PreKeyRecord>(STORES.preKeys, "readonly", (s) => s.get(id));
  }

  async putPreKey(record: PreKeyRecord): Promise<void> {
    await this.put(STORES.preKeys, record.id, record);
  }

  async removePreKey(id: number): Promise<void> {
    await this.run(STORES.preKeys, "readwrite", (s) => s.delete(id));
  }

  async getSession(address: string): Promise<Uint8Array | undefined> {
    return this.run<Uint8Array>(STORES.sessions, "readonly", (s) => s.get(address));
  }

  async putSession(address: string, data: Uint8Array): Promise<void> {
    await this.put(STORES.sessions, address, data);
  }

  async getIdentityKey(address: string): Promise<Uint8Array | undefined> {
    return this.run<Uint8Array>(STORES.identities, "readonly", (s) => s.get(address));
  }

  async putIdentityKey(address: string, key: Uint8Array): Promise<void> {
    await this.put(STORES.identities, address, key);
  }
}
