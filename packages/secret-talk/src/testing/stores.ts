import "fake-indexeddb/auto";
import { DatabaseSync } from "node:sqlite";
import { IdbStore } from "../idb";
import { type SqlDatabase, SqlStore } from "../sql";
import { MemoryStore, type SecretStore } from "../store";

/** The phone's SQLite, as Node has it: without the encryption, which is SQLCipher's own. */
export function sqlite(file = ":memory:"): SqlDatabase {
  const db = new DatabaseSync(file);
  return {
    run: async (sql) => db.exec(sql),
    all: async <Row>(sql: string, values: string[]) => db.prepare(sql).all(...values) as Row[],
    write: async (statements) => {
      db.exec("BEGIN");
      try {
        for (const [sql, values] of statements) db.prepare(sql).run(...values);
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
    close: async () => db.close(),
  };
}

export function sqlStore(db = sqlite()): { store: SqlStore; device: () => unknown } {
  let device: unknown;
  const store = new SqlStore({
    open: async () => ({ db, device }),
    saveDevice: async (next) => {
      device = next;
    },
  });
  return { store, device: () => device };
}

let accounts = 0;

/** Every storage the engine runs on: its tests run on each. */
export const STORES: Array<[string, () => SecretStore]> = [
  ["memory", () => new MemoryStore()],
  ["IndexedDB", () => new IdbStore(`account-${++accounts}`)],
  ["SQLite", () => sqlStore().store],
];
