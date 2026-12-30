import "fake-indexeddb/auto";
import { afterEach, expect, it, vi } from "vitest";
import { IdbStore } from "./idb";

afterEach(() => vi.restoreAllMocks());

/** A private window of Safari: a `Blob` fails its request, and the transaction with it. */
function refuseBlobs() {
  const put = IDBObjectStore.prototype.put;
  vi.spyOn(IDBObjectStore.prototype, "put").mockImplementation(function (
    this: IDBObjectStore,
    value: unknown,
    key?: IDBValidKey,
  ) {
    // Adding a key that is there fails in the same way: by the request, later.
    if (!(value instanceof Blob)) return put.call(this, value, key);
    put.call(this, 0, "taken");
    return this.add(0, "taken");
  });
}

const file = new Blob([new Uint8Array([0, 1, 255])]);

it.each([
  ["takes a `Blob`", () => {}],
  ["refuses a `Blob`", refuseBlobs],
])("keeps a file with what is said of it where the database %s", async (_, browser) => {
  browser();
  const store = new IdbStore(crypto.randomUUID());
  await store.write([
    ["plain/1", { text: "京都だよ" }],
    ["file/1", file],
  ]);
  const kept = await store.get<Blob>("file/1");
  expect(kept).toBeInstanceOf(Blob);
  expect(await kept?.bytes()).toEqual(await file.bytes());
  expect((await store.list<Blob>("file/"))[0]?.[1].size).toBe(3);
  // Nothing of the asking stays.
  expect(await store.keys("")).toEqual(["file/1", "plain/1"]);
});
