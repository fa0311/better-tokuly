/**
 * A secret-talk store for a phone: rows of an SQLite database, which the app opens encrypted
 * (SQLCipher), beside the device itself with its signing key, which the phone's secure storage holds.
 */
import { fromKeptText, toKeptText } from "@tokuly/core/query";
import { DEVICE, type DeviceStore } from "./store";

/** Text, or the bytes of a file. */
export type SqlValue = string | Uint8Array;

/** What the store needs of the platform's SQLite. */
export interface SqlDatabase {
  run(sql: string): Promise<void>;
  all<Row>(sql: string, values: string[]): Promise<Row[]>;
  /** All of them in one transaction, or none. */
  write(statements: Array<[sql: string, values: SqlValue[]]>): Promise<void>;
  close(): Promise<void>;
}

export interface SqlStoreOptions {
  /** The database, encrypted by whoever opens it, and the device; missing until it is one. */
  open(): Promise<{ db: SqlDatabase; device?: unknown }>;
  saveDevice(device: unknown): Promise<void>;
}

/** Of `kept`, which holds values as text, or of `files`, which holds bytes as they are. */
interface Row {
  key: string;
  value: string | null;
  bytes: Uint8Array | null;
}

/** The rows of both tables that `where` says. */
const both = (columns: "rows" | "keys", where: string) =>
  columns === "keys"
    ? `SELECT key FROM kept WHERE ${where} UNION ALL SELECT key FROM files WHERE ${where} ORDER BY key`
    : `SELECT key, value, NULL AS bytes FROM kept WHERE ${where}
       UNION ALL SELECT key, NULL AS value, bytes FROM files WHERE ${where} ORDER BY key`;
const ONE = "key = ?1";
const RANGE = "key >= ?1 AND key < ?2";

export class SqlStore implements DeviceStore {
  broken = false;
  private closed = false;
  private readonly opened: Promise<{ db: SqlDatabase; device?: unknown }>;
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
    return opened;
  }

  private use<T>(work: (opened: { db: SqlDatabase; device?: unknown }) => Promise<T>): Promise<T> {
    const next = this.turn.then(async () => {
      if (this.closed) throw new Error("the secret-talk store is closed");
      return work(await this.opened);
    });
    this.turn = next.catch(() => {});
    return next;
  }

  get<T>(key: string): Promise<T | undefined> {
    return this.use(async ({ db, device }) => {
      if (key === DEVICE) return device as T | undefined;
      const [row] = await db.all<Row>(both("rows", ONE), [key]);
      return row && keptIn<T>(row);
    });
  }

  list<T>(prefix: string): Promise<Array<[string, T]>> {
    return this.use(async ({ db }) =>
      (await db.all<Row>(both("rows", RANGE), range(prefix))).map((row): [string, T] => [
        row.key,
        keptIn<T>(row),
      ]),
    );
  }

  keys(prefix: string): Promise<string[]> {
    return this.use(async ({ db }) =>
      (await db.all<Pick<Row, "key">>(both("keys", RANGE), range(prefix))).map((row) => row.key),
    );
  }

  /**
   * One transaction, but for the device itself, which is in the secure storage: it is written last,
   * so a device that is gone leaves nothing behind that was made with its keys.
   */
  write(puts: Array<[string, unknown]>, deletes: string[] = []): Promise<void> {
    return this.use(async (opened) => {
      const statements: Array<[string, SqlValue[]]> = [
        ...deletes
          .filter((key) => key !== DEVICE)
          .flatMap(
            (key): Array<[string, SqlValue[]]> => [
              ["DELETE FROM kept WHERE key = ?", [key]],
              ["DELETE FROM files WHERE key = ?", [key]],
            ],
          ),
        ...puts
          .filter(([key]) => key !== DEVICE)
          .map(([key, value]): [string, SqlValue[]] =>
            value instanceof Uint8Array
              ? ["INSERT OR REPLACE INTO files (key, bytes) VALUES (?, ?)", [key, value]]
              : [
                  "INSERT OR REPLACE INTO kept (key, value) VALUES (?, ?)",
                  [key, toKeptText({ value })],
                ],
          ),
      ];
      if (statements.length) await opened.db.write(statements);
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

const keptIn = <T>({ value, bytes }: Row): T =>
  value === null ? (bytes as T) : (fromKeptText(value) as { value: T }).value;
