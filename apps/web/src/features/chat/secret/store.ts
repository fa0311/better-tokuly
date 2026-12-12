/**
 * Where a device keeps its secret-talk keys and what it decrypted: one store
 * per account on this browser (IndexedDB, see `idb.ts`), a map in tests.
 * Writes are atomic, so a group's state never moves on without the messages
 * it decrypted on the way (or the other way round).
 */
export interface SecretStore {
  get<T>(key: string): Promise<T | undefined>;
  /** Every entry whose key starts with `prefix`. */
  list<T>(prefix: string): Promise<Array<[string, T]>>;
  /** Puts and deletes as one transaction. */
  write(puts: Array<[string, unknown]>, deletes?: string[]): Promise<void>;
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

  /** Everything, for tests that look inside. */
  keys(): string[] {
    return [...this.data.keys()];
  }
}
