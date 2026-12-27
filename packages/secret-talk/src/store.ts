/** The entry with this device's own signing key; a store may keep it apart from the others. */
export const DEVICE = "device";

/**
 * Where a device keeps its secret-talk keys and what it decrypted: one store
 * per account (IndexedDB in a browser, see `idb.ts`), a map in tests.
 * A value that is `StoredBytes` itself is a file, encrypted; the store takes it over. One that is a
 * `Uint8Array` is a file from before they were kept encrypted: it is still read, none is written.
 * Writes are atomic, so a group's state never moves on without the messages
 * it decrypted on the way (or the other way round).
 */
export interface SecretStore {
  get<T>(key: string): Promise<T | undefined>;
  /** Every entry whose key starts with `prefix`. */
  list<T>(prefix: string): Promise<Array<[string, T]>>;
  /** The keys alone, for whoever has no use for the values. */
  keys(prefix: string): Promise<string[]>;
  /** Puts and deletes as one transaction. */
  write(puts: Array<[string, unknown]>, deletes?: string[]): Promise<void>;
}

/** A store that opens by itself, may turn out not to open, and is let go of. */
export interface DeviceStore extends SecretStore {
  /** It could not be opened: the next try needs a new one. */
  readonly broken: boolean;
  close(): Promise<void>;
}

export class MemoryStore implements SecretStore {
  private readonly data = new Map<string, unknown>();

  async get<T>(key: string): Promise<T | undefined> {
    return structuredClone(this.data.get(key)) as T | undefined;
  }

  async list<T>(prefix: string): Promise<Array<[string, T]>> {
    return [...this.data.entries()]
      .filter(([key]) => key.startsWith(prefix))
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([key, value]) => [key, structuredClone(value) as T]);
  }

  async write(puts: Array<[string, unknown]>, deletes: string[] = []): Promise<void> {
    for (const key of deletes) this.data.delete(key);
    for (const [key, value] of puts) this.data.set(key, structuredClone(value));
  }

  async keys(prefix: string): Promise<string[]> {
    return [...this.data.keys()].filter((key) => key.startsWith(prefix)).sort();
  }
}
