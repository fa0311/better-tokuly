import { QueryClient } from "@tanstack/react-query";
import { create, identity } from "@tokuly/api";
import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as Kept from "./kept";

const UNREAD = ["chat", "unread"];
const account = (handle: string) => ({
  me: create(identity.MeSchema, { user: { id: `u-${handle}`, handle } }),
  sessionId: `s-${handle}`,
});
const session = (handle: string) => ({ sessionId: `s-${handle}`, handle });

let kept: typeof Kept;
/** What the page tells its listeners. */
const page = Object.assign(new EventTarget(), { visibilityState: "visible" });

/** Another page load of the same browser. */
async function newPage(): Promise<typeof Kept> {
  vi.resetModules();
  return await import("./kept");
}

/** Every record on disk. */
async function onDisk(): Promise<Record<string, { sessionId: string; text: string }>> {
  const { keptDb } = await import("#/lib/kept-db");
  const db = await keptDb();
  const keys = await db.getAllKeys("kept");
  return Object.fromEntries(
    await Promise.all(keys.map(async (key) => [key, (await db.get("kept", key))!] as const)),
  );
}

/** Keeps a cache holding `total` unread as the account, and writes it. */
async function keepUnread(from: typeof Kept, handle: string, total: bigint) {
  const client = new QueryClient();
  const keeping = from.keepQueries(client, session(handle));
  await keeping.restored;
  client.setQueryData(UNREAD, { total });
  keeping.flush();
  return { client, keeping };
}

const restored = async (from: typeof Kept, handle: string) => {
  const client = new QueryClient();
  await from.keepQueries(client, session(handle)).restored;
  return client.getQueryData(UNREAD);
};

describe("what this browser keeps of the account", () => {
  beforeEach(async () => {
    vi.stubGlobal("indexedDB", new IDBFactory());
    vi.stubGlobal("document", page);
    vi.stubGlobal("window", new EventTarget());
    kept = await newPage();
  });
  afterEach(() => void vi.unstubAllGlobals());

  it("is there on the next start: who it is, and its lists", async () => {
    await kept.rememberAccount(account("haru"), true);
    await keepUnread(kept, "haru", 3n);
    const next = await newPage();
    expect(await next.rememberedAccount()).toMatchObject({
      sessionId: "s-haru",
      me: { user: { handle: "haru" } },
    });
    expect(await restored(next, "haru")).toEqual({ total: 3n });
  });

  it("is gone for a page of another MAJOR of the API", async () => {
    await kept.rememberAccount(account("haru"), true);
    vi.doMock("@tokuly/api/version", async (original) => {
      const version = await original<typeof import("@tokuly/api/version")>();
      return { ...version, API_MAJOR: version.API_MAJOR + 1 };
    });
    const next = await newPage();
    vi.doUnmock("@tokuly/api/version");
    expect(await next.rememberedAccount()).toBeUndefined();
    await next.rememberAccount(account("haru"), true);
    expect(await next.rememberedAccount()).toMatchObject({ sessionId: "s-haru" });
  });

  it("is never read as another account, and goes when that one enters", async () => {
    await kept.rememberAccount(account("haru"), true);
    await keepUnread(kept, "haru", 3n);
    expect(await restored(kept, "mio")).toBeUndefined();
    await kept.rememberAccount(account("mio"), true);
    expect(Object.keys(await onDisk())).toEqual(["active"]);
    expect(JSON.stringify(await onDisk())).not.toContain("haru");
  });

  it("is gone after a sign-out, whatever is still on its way, from another tab too", async () => {
    await kept.rememberAccount(account("haru"), true);
    const { client, keeping } = await keepUnread(kept, "haru", 3n);
    const otherTab = await newPage();
    const other = await keepUnread(otherTab, "haru", 4n);
    await kept.forgetAccount();
    expect(await onDisk()).toEqual({});

    client.setQueryData(UNREAD, { total: 5n });
    keeping.flush();
    other.client.setQueryData(UNREAD, { total: 6n });
    other.keeping.flush();
    // The other tab has not heard of it: its session is refreshed or its profile changes.
    await otherTab.rememberAccount(account("haru"), false);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(await onDisk()).toEqual({});
    expect(await otherTab.rememberedAccount()).toBeUndefined();
  });

  it("stays when a tab of the account before leaves late", async () => {
    await kept.rememberAccount(account("mio"), true);
    await kept.forgetAccount("s-haru");
    expect(await kept.rememberedAccount()).toMatchObject({ sessionId: "s-mio" });
  });

  it("is written when the page goes out of view", async () => {
    await kept.rememberAccount(account("haru"), true);
    const client = new QueryClient();
    await kept.keepQueries(client, session("haru")).restored;
    client.setQueryData(UNREAD, { total: 7n });
    page.visibilityState = "hidden";
    page.dispatchEvent(new Event("visibilitychange"));
    page.visibilityState = "visible";
    await vi.waitFor(async () => expect((await onDisk()).queries?.text).toContain('"7"'));
  });

  it("is nothing where the browser threw it away or has no storage", async () => {
    await kept.rememberAccount(account("haru"), true);
    await keepUnread(kept, "haru", 3n);
    vi.stubGlobal("indexedDB", new IDBFactory());
    const evicted = await newPage();
    expect(await evicted.rememberedAccount()).toBeUndefined();
    expect(await restored(evicted, "haru")).toBeUndefined();

    vi.stubGlobal("indexedDB", undefined);
    const without = await newPage();
    expect(await without.rememberedAccount()).toBeUndefined();
    await without.rememberAccount(account("haru"), true);
    expect(await restored(without, "haru")).toBeUndefined();
  });
});
