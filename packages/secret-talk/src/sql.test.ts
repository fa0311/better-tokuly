import { describe, expect, it } from "vitest";
import type { StoredBytes } from "./files";
import { SqlStore, type SqlStoreOptions } from "./sql";
import { bytesOf, memoryShelf, sqlite, sqlStore } from "./testing/stores";

describe("the SQLite store", () => {
  it("keeps the device out of the database", async () => {
    const db = sqlite();
    const { store, device } = sqlStore(db);
    const signKey = new Uint8Array(32).fill(7);
    await store.write([
      ["device", { id: "d", signKey }],
      ["plain/t/m", { text: "a secret", at: 5n }],
    ]);
    const rows = await db.all<{ key: string }>("SELECT key FROM kept", []);
    expect(rows.map((row) => row.key)).toEqual(["plain/t/m"]);
    expect(await store.get("plain/t/m")).toEqual({ text: "a secret", at: 5n });
    expect(device()).toEqual({ id: "d", signKey });
    expect(await store.get("device")).toEqual({ id: "d", signKey });

    await store.write([], ["device"]);
    expect(device()).toBeUndefined();
    expect(await store.get("device")).toBeUndefined();
    expect(await store.keys("")).toEqual(["plain/t/m"]);
  });

  it("changes nothing when a write fails, and goes on after it", async () => {
    const db = sqlite();
    const { store, device } = sqlStore(db);
    await store.write([["a", 1]]);
    const write = db.write;
    db.write = (statements) => write([...statements, ["not SQL", []]]);
    await expect(
      store.write([
        ["a", 2],
        ["device", { id: "d" }],
      ]),
    ).rejects.toThrow();
    db.write = write;
    expect(await store.get("a")).toBe(1);
    expect(device()).toBeUndefined();
  });

  it("keeps files beside the database, one for each row, and none without", async () => {
    const db = sqlite();
    const kept = new Map<string, StoredBytes>([["left by a run that ended", new Blob(["x"])]]);
    const { store } = sqlStore(db, memoryShelf(kept));
    const read = async (key: string) => {
      const file = await store.get<StoredBytes>(key);
      return file && Buffer.from(await bytesOf(file.stream())).toString();
    };
    await store.write([
      ["file/a", new Blob(["one"])],
      ["file/b", new Blob(["two"])],
    ]);
    expect([await read("file/a"), await read("file/b")]).toEqual(["one", "two"]);
    expect(kept.size).toBe(2);
    await store.write([["file/a", new Blob(["three"])]], ["file/b"]);
    expect([await read("file/a"), await store.get("file/b")]).toEqual(["three", undefined]);
    expect(kept.size).toBe(1);
    const write = db.write;
    db.write = () => Promise.reject(new Error("no room"));
    await expect(store.write([["file/a", new Blob(["four"])]])).rejects.toThrow("no room");
    db.write = write;
    expect(await read("file/a")).toBe("three");
    expect(kept.size).toBe(1);
  });

  it("still has the files kept in it from before, until they are dropped", async () => {
    const db = sqlite();
    const { store } = sqlStore(db);
    await store.keys("");
    await db.run("INSERT INTO files (key, bytes) VALUES ('file/old', x'010203')");
    expect(await store.get("file/old")).toEqual(new Uint8Array([1, 2, 3]));
    expect(await store.keys("file/")).toEqual(["file/old"]);
    await store.write([], ["file/old"]);
    expect(await store.get("file/old")).toBeUndefined();
  });

  it("writes nothing once it is closed, also what was asked for before it could open", async () => {
    let open: (value: Awaited<ReturnType<SqlStoreOptions["open"]>>) => void = () => {};
    const saved: unknown[] = [];
    const store = new SqlStore({
      open: () =>
        new Promise((resolve) => {
          open = resolve;
        }),
      saveDevice: async (device) => {
        saved.push(device);
      },
    });
    const early = store.write([["device", { id: "d" }]]).catch(() => "refused");
    await Promise.resolve();
    const closed = store.close();
    open({ db: sqlite(), shelf: memoryShelf() });
    await closed;
    await early;
    const before = saved.length;
    await expect(store.write([["device", { id: "e" }]])).rejects.toThrow("closed");
    expect(saved).toHaveLength(before);
  });

  it("says that it could not be opened", async () => {
    const store = new SqlStore({
      open: () => Promise.reject(new Error("the phone says no")),
      saveDevice: async () => {},
    });
    await expect(store.get("a")).rejects.toThrow("the phone says no");
    expect(store.broken).toBe(true);
    await store.close();
  });
});
