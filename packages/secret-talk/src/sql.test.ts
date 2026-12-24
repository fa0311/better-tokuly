import { describe, expect, it } from "vitest";
import { SqlStore } from "./sql";
import { sqlite, sqlStore } from "./testing/stores";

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

  it("writes nothing once it is closed, also what was asked for before it could open", async () => {
    let open: (value: { db: ReturnType<typeof sqlite> }) => void = () => {};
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
    open({ db: sqlite() });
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
