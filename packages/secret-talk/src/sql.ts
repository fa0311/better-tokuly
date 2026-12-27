/**
 * A secret-talk store for a phone: rows of an SQLite database, which the app opens encrypted
 * (SQLCipher), beside the device itself with its signing key, which the phone's secure storage holds.
 */
import { fromKeptText, toKeptText } from "@tokuly/core/query";
import type { StoredBytes } from "./files";
import { DEVICE, type DeviceStore } from "./store";

/** What the store needs of the platform's SQLite. */
export interface SqlDatabase {
  run(sql: string): Promise<void>;
  all<Row>(sql: string, values: string[]): Promise<Row[]>;
  /** All of them in one transaction, or none. */
  write(statements: Array<[sql: string, values: string[]]>): Promise<void>;
  close(): Promise<void>;
}

/**
 * The files beside the database, each under a name of its own. They are encrypted, with keys that
 * only the database has: a file in a row of it would have to fit in memory.
 */
export interface FileShelf {
  /** Takes a file over, and names it. */
  add(file: StoredBytes): string;
  get(name: string): StoredBytes;
  remove(name: string): void;
  names(): string[];
}

interface Opened {
  db: SqlDatabase;
  shelf: FileShelf;
  device?: unknown;
}

export interface SqlStoreOptions {
  /** The database, encrypted by whoever opens it, and the device; missing until it is one. */
  open(): Promise<Opened>;
  saveDevice(device: unknown): Promise<void>;
}

/**
 * Of `kept`, which holds values as text, of `shelved`, which names the files beside the database, or
 * of `files`, which holds files in the clear from before they were kept encrypted: none is added.
 */
interface Row {
  key: string;
  value: string | null;
  name: string | null;
  bytes: Uint8Array | null;
}

const TABLES = ["kept", "shelved", "files"];

/** The rows of the tables that `where` says. */
const rows = (where: string) =>
  `SELECT key, value, NULL AS name, NULL AS bytes FROM kept WHERE ${where}
   UNION ALL SELECT key, NULL, name, NULL FROM shelved WHERE ${where}
   UNION ALL SELECT key, NULL, NULL, bytes FROM files WHERE ${where} ORDER BY key`;
const keys = (where: string) =>
  `${TABLES.map((table) => `SELECT key FROM ${table} WHERE ${where}`).join(" UNION ALL ")} ORDER BY key`;
const ONE = "key = ?1";
const RANGE = "key >= ?1 AND key < ?2";

export class SqlStore implements DeviceStore {
  broken = false;
  private closed = false;
  private readonly opened: Promise<Opened>;
  /** One thing at a time: nothing is read in the middle of a write. */
  private turn: Promise<unknown> = Promise.resolve();

  constructor(private readonly options: SqlStoreOptions) {
    this.opened = this.start();
    this.opened.catch(() => {
      this.broken = true;
    });
  }

  private async start() {
    const opened = await this.options.open();
    await opened.db.run("PRAGMA journal_mode = WAL");
    await opened.db.run(
      "CREATE TABLE IF NOT EXISTS kept (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL) WITHOUT ROWID",
    );
    await opened.db.run(
      "CREATE TABLE IF NOT EXISTS files (key TEXT PRIMARY KEY NOT NULL, bytes BLOB NOT NULL)",
    );
    await opened.db.run(
      "CREATE TABLE IF NOT EXISTS shelved (key TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL) WITHOUT ROWID",
    );
    // What the app was ended in the middle of.
    const named = await opened.db.all<{ name: string }>("SELECT name FROM shelved", []);
    const known = new Set(named.map(({ name }) => name));
    for (const name of opened.shelf.names()) if (!known.has(name)) opened.shelf.remove(name);
    return opened;
  }

  private use<T>(work: (opened: Opened) => Promise<T>): Promise<T> {
    const next = this.turn.then(async () => {
      if (this.closed) throw new Error("the secret-talk store is closed");
      return work(await this.opened);
    });
    this.turn = next.catch(() => {});
    return next;
  }

  get<T>(key: string): Promise<T | undefined> {
    return this.use(async ({ db, shelf, device }) => {
      if (key === DEVICE) return device as T | undefined;
      const [row] = await db.all<Row>(rows(ONE), [key]);
      return row && keptIn<T>(row, shelf);
    });
  }

  list<T>(prefix: string): Promise<Array<[string, T]>> {
    return this.use(async ({ db, shelf }) =>
      (await db.all<Row>(rows(RANGE), range(prefix))).map((row): [string, T] => [
        row.key,
        keptIn<T>(row, shelf),
      ]),
    );
  }

  keys(prefix: string): Promise<string[]> {
    return this.use(async ({ db }) =>
      (await db.all<Pick<Row, "key">>(keys(RANGE), range(prefix))).map((row) => row.key),
    );
  }

  /**
   * One transaction, but for the device itself, which is in the secure storage: it is written last,
   * so a device that is gone leaves nothing behind that was made with its keys. A file is on the shelf
   * before its row says so, and leaves it after.
   */
  write(puts: Array<[string, unknown]>, deletes: string[] = []): Promise<void> {
    return this.use(async (opened) => {
      const { db, shelf } = opened;
      const changed = [...new Set([...deletes, ...puts.map(([key]) => key)])];
      const replaced: string[] = [];
      for (const key of changed)
        for (const { name } of await db.all<{ name: string }>(
          "SELECT name FROM shelved WHERE key = ?1",
          [key],
        ))
          replaced.push(name);
      const added: string[] = [];
      try {
        const statements = changed
          .filter((key) => key !== DEVICE)
          .flatMap((key) =>
            TABLES.map((table): [string, string[]] => [
              `DELETE FROM ${table} WHERE key = ?`,
              [key],
            ]),
          );
        for (const [key, value] of new Map(puts)) {
          if (key === DEVICE) continue;
          if (isStored(value)) {
            const name = shelf.add(value);
            added.push(name);
            statements.push(["INSERT INTO shelved (key, name) VALUES (?, ?)", [key, name]]);
          } else
            statements.push([
              "INSERT INTO kept (key, value) VALUES (?, ?)",
              [key, toKeptText({ value })],
            ]);
        }
        if (statements.length) await db.write(statements);
      } catch (error) {
        for (const name of added) shelf.remove(name);
        throw error;
      }
      for (const name of replaced) shelf.remove(name);
      const put = puts.find(([key]) => key === DEVICE);
      if (!put && !deletes.includes(DEVICE)) return;
      await this.options.saveDevice(put?.[1]);
      opened.device = put?.[1];
    });
  }

  async close(): Promise<void> {
    if (this.closed) return;
    this.closed = true;
    await this.turn;
    try {
      await (await this.opened).db.close();
    } catch {
      // Never opened: nothing to close.
    }
  }
}

/** Everything that starts with `prefix`: keys are plain ASCII, so nothing sorts after U+10FFFF. */
const range = (prefix: string): [string, string] => [prefix, `${prefix}\u{10FFFF}`];

const isStored = (value: unknown): value is StoredBytes =>
  typeof (value as Partial<StoredBytes> | undefined)?.stream === "function";

const keptIn = <T>({ value, name, bytes }: Row, shelf: FileShelf): T => {
  if (name !== null) return shelf.get(name) as T;
  return value === null ? (bytes as T) : (fromKeptText(value) as { value: T }).value;
};
