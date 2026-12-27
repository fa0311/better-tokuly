import "fake-indexeddb/auto";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type { FileDesk, StoredBytes } from "../files";
import { IdbStore } from "../idb";
import { type FileShelf, type SqlDatabase, SqlStore } from "../sql";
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

/** All of a stream, in memory. */
export async function bytesOf(content: ReadableStream<Uint8Array>): Promise<Uint8Array> {
  const pieces: Uint8Array[] = [];
  for await (const piece of content as AsyncIterable<Uint8Array>) pieces.push(piece);
  return new Uint8Array(Buffer.concat(pieces));
}

/** Files in memory, as a browser has them. */
export const desk: FileDesk<Blob> = {
  store: async (content) => new Blob([(await bytesOf(content)) as Uint8Array<ArrayBuffer>]),
  sha256: () => createHash("sha256"),
};

export function memoryShelf(files = new Map<string, StoredBytes>()): FileShelf {
  let made = 0;
  return {
    add: (file) => {
      made += 1;
      files.set(`file-${made}`, file);
      return `file-${made}`;
    },
    get: (name) => files.get(name) ?? new Blob(),
    remove: (name) => void files.delete(name),
    names: () => [...files.keys()],
  };
}

export function sqlStore(
  db = sqlite(),
  shelf = memoryShelf(),
): { store: SqlStore; device: () => unknown } {
  let device: unknown;
  const store = new SqlStore({
    open: async () => ({ db, shelf, device }),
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
