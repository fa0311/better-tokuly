/**
 * A secret-talk store for a phone: rows of an SQLite database, which the app opens encrypted
 * (SQLCipher), beside the device itself with its signing key, which the phone's secure storage holds.
 */
import { fromKeptText, toKeptText } from "@tokuly/core/query";
import { DEVICE, type DeviceStore } from "./store";

/** What the store needs of the platform's SQLite. */
export interface SqlDatabase {
  run(sql: string): Promise<void>;
  all<Row>(sql: string, values: string[]): Promise<Row[]>;
  /** All of them in one transaction, or none. */
  write(statements: Array<[sql: string, values: string[]]>): Promise<void>;
  close(): Promise<void>;
}

export interface SqlStoreOptions {
  /** The database, encrypted by whoever opens it, and the device; missing until it is one. */
  open(): Promise<{ db: SqlDatabase; device?: unknown }>;
  saveDevice(device: unknown): Promise<void>;
}

interface Row {
  key: string;
  value: string;
}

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
      const [row] = await db.all<Row>("SELECT key, value FROM kept WHERE key = ?", [key]);
      return row && keptIn<T>(row);
    });
  }

  list<T>(prefix: string): Promise<Array<[string, T]>> {
    return this.use(async ({ db }) =>
      (
        await db.all<Row>(
          "SELECT key, value FROM kept WHERE key >= ? AND key < ? ORDER BY key",
          range(prefix),
        )
      ).map((row): [string, T] => [row.key, keptIn<T>(row)]),
    );
  }

  keys(prefix: string): Promise<string[]> {
    return this.use(async ({ db }) =>
      (
        await db.all<Pick<Row, "key">>(
          "SELECT key FROM kept WHERE key >= ? AND key < ? ORDER BY key",
          range(prefix),
        )
      ).map((row) => row.key),
    );
  }

  /**
   * One transaction, but for the device itself, which is in the secure storage: it is written last,
   * so a device that is gone leaves nothing behind that was made with its keys.
   */
  write(puts: Array<[string, unknown]>, deletes: string[] = []): Promise<void> {
    return this.use(async (opened) => {
      const statements: Array<[string, string[]]> = [
        ...deletes
          .filter((key) => key !== DEVICE)
          .map((key): [string, string[]] => ["DELETE FROM kept WHERE key = ?", [key]]),
        ...puts
          .filter(([key]) => key !== DEVICE)
          .map(([key, value]): [string, string[]] => [
            "INSERT OR REPLACE INTO kept (key, value) VALUES (?, ?)",
            [key, toKeptText({ value })],
          ]),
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

const keptIn = <T>({ value }: Row): T => (fromKeptText(value) as { value: T }).value;
