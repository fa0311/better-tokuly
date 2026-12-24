import { describe, expect, it } from "vitest";
import { STORES } from "./testing/stores";

describe.each(STORES)("what is kept in %s", (_, newStore) => {
  it("gives back what was put, bytes and all", async () => {
    const store = newStore();
    const value = { bytes: new Uint8Array([0, 1, 255]), at: 5, none: undefined, words: "秘密" };
    await store.write([["a", value]]);
    const read = await store.get<typeof value>("a");
    expect(read).toEqual(value);
    expect(read?.bytes).toBeInstanceOf(Uint8Array);
    expect(await store.get("b")).toBeUndefined();
  });

  it("lists by the start of the key, in its order", async () => {
    const store = newStore();
    await store.write([
      ["plain/1/b", 2],
      ["plain/1/a", 1],
      ["plain/10/a", 3],
      ["plain", 4],
    ]);
    expect(await store.list("plain/1/")).toEqual([
      ["plain/1/a", 1],
      ["plain/1/b", 2],
    ]);
    expect(await store.keys("plain/1/")).toEqual(["plain/1/a", "plain/1/b"]);
    expect(await store.keys("")).toHaveLength(4);
  });

  it("puts and deletes in one write; a key that is both is put", async () => {
    const store = newStore();
    await store.write([["a", 1]]);
    await store.write([["b", 2]], ["a", "b"]);
    expect(await store.list("")).toEqual([["b", 2]]);
  });
});
