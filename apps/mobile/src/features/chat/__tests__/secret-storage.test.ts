import type { Account } from "#/features/session/account";
import { SERVER_URL, serverScope } from "#/lib/config";
import { readSecure, writeJson, writeSecure } from "#/platform/secure-storage";
import { files } from "#/testing/files";
import { removeSecretTalks, secretTalkEntries, storageOf } from "../secret/storage";

const nameOf = (session: string, server = SERVER_URL) => `${serverScope(server)}.${session}`;
const databaseOf = (session: string, server?: string) =>
  `documents/secret-talks/${nameOf(session, server)}/talks.db`;
const entryOf = (session: string, server?: string) =>
  `tokuly.secret-talks.${nameOf(session, server)}`;
let mockActive = "main";
let mockBytes = 0;
let mockCipher = true;
const mockRun: string[] = [];

jest.mock("expo-file-system", () => require("#/testing/files").fileSystem);
jest.mock("expo-crypto", () => ({
  getRandomBytesAsync: async (length: number) => new Uint8Array(length).fill(++mockBytes),
}));
jest.mock("expo-sqlite", () => ({
  openDatabaseAsync: async (name: string, _options: unknown, directory: string) => {
    const { files: disk } = require("#/testing/files");
    const path = `${directory.replace("file:///", "")}/${name}`;
    if (!disk.has(path)) disk.set(path, "");
    return {
      closeAsync: async () => {},
      getFirstAsync: async () => (mockCipher ? { cipher_version: "4" } : null),
      execAsync: async (sql: string) => void mockRun.push(sql),
    };
  },
}));
jest.mock("#/features/session/account", () => ({
  ensureActive: (account: { sessionId: string }) => {
    if (account.sessionId !== mockActive) throw new Error("another account");
  },
}));

const account = (sessionId: string) => ({ sessionId, userId: `u-${sessionId}` }) as Account;
const DEVICE = { id: "d1", secret: new Uint8Array([1, 2, 3]) };

beforeEach(async () => {
  mockActive = "main";
  mockCipher = true;
  mockRun.length = 0;
  await removeSecretTalks(() => false);
  files.clear();
});

/** A store with a device in it, as after a first talk; what it was opened with. */
async function made(session: string) {
  mockActive = session;
  const store = storageOf(account(session));
  await store.open();
  await store.saveDevice({ ...DEVICE, id: session });
  files.set(databaseOf(session), `of ${session}`);
  return mockRun.at(-1);
}

describe("where a phone keeps its secret talks", () => {
  it("holds the keys in the secure storage and opens the same database with them again", async () => {
    expect((await storageOf(account("main")).open()).device).toBeUndefined();
    const key = await made("main");
    expect(key).toMatch(/^PRAGMA key = "x'[0-9a-f]{64}'"$/);

    expect((await storageOf(account("main")).open()).device).toEqual({ ...DEVICE, id: "main" });
    expect(mockRun).toEqual([key, key, key]);
    expect([...files]).toEqual([[databaseOf("main"), "of main"]]);
  });

  it("gives each session a store and keys of its own, which wait while another one is in use", async () => {
    const main = await made("main");
    const other = await made("other");
    expect(other).not.toEqual(main);
    expect(files.get(databaseOf("main"))).toBe("of main");

    mockActive = "main";
    expect((await storageOf(account("main")).open()).device).toEqual({ ...DEVICE, id: "main" });
    expect(mockRun.at(-1)).toEqual(main);
  });

  it("opens nothing of an account that is not the one in use", async () => {
    await made("main");
    mockActive = "other";
    mockRun.length = 0;
    await expect(storageOf(account("main")).open()).rejects.toThrow("another account");
    await expect(storageOf(account("third")).open()).rejects.toThrow("another account");
    expect(mockRun).toEqual([]);
    expect(await readSecure(entryOf("third"))).toBeNull();
    expect([...files.keys()]).toEqual([databaseOf("main")]);
  });

  it("opens nothing when another account took over while the keys were read", async () => {
    await made("main");
    mockRun.length = 0;
    const opening = storageOf(account("main")).open();
    // Past the first look at who is in use; the keys are on their way.
    await Promise.resolve().then(() => {
      mockActive = "other";
    });
    await expect(opening).rejects.toThrow("another account");
    expect(mockRun).toEqual([]);
  });

  it("throws a database away whose keys are gone", async () => {
    const before = await made("main");
    await writeSecure(entryOf("main"), null);
    expect((await storageOf(account("main")).open()).device).toBeUndefined();
    expect(mockRun.at(-1)).not.toEqual(before);
    expect(files.get(databaseOf("main"))).toBe("");
  });

  it("writes nothing with an SQLite that cannot encrypt", async () => {
    mockCipher = false;
    await expect(storageOf(account("main")).open()).rejects.toThrow("SQLCipher");
    expect(mockRun).toEqual([]);
  });

  it("removes keys and database of the sessions that go, and no other's", async () => {
    await made("main");
    await made("other");
    // A folder whose keys and name are gone already.
    files.set(databaseOf("lost"), "of lost");
    await removeSecretTalks((session) => session === "other");
    expect(await readSecure(entryOf("main"))).toBeNull();
    expect(await readSecure(entryOf("other"))).not.toBeNull();
    expect([...files.keys()]).toEqual([databaseOf("other")]);
    expect(await secretTalkEntries()).toEqual(["tokuly.secret-talks", entryOf("other")]);
  });

  it("leaves another server's stores to that server's sessions, but names them to a new install", async () => {
    const elsewhere = "https://elsewhere.example";
    await writeJson("tokuly.secret-talks", [nameOf("far", elsewhere)]);
    await writeSecure(entryOf("far", elsewhere), "keys");
    files.set(databaseOf("far", elsewhere), "of far");
    await removeSecretTalks(() => false);
    expect(await readSecure(entryOf("far", elsewhere))).toBe("keys");
    expect(files.size).toBe(1);
    expect(await secretTalkEntries()).toContain(entryOf("far", elsewhere));
  });

  it("does not bring the keys of a removed store back with a device saved late", async () => {
    mockActive = "main";
    const store = storageOf(account("main"));
    await store.open();
    await removeSecretTalks(() => false);
    await expect(store.saveDevice(DEVICE)).rejects.toThrow("removed");
    expect(await readSecure(entryOf("main"))).toBeNull();
  });
});
