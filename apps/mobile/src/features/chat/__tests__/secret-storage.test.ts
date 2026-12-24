import type { Account } from "#/features/session/account";
import { readSecure } from "#/platform/secure-storage";
import { files } from "#/testing/files";
import { removeSecretTalks, SECRET_KEYS, storageOf } from "../secret/storage";

const DATABASE = "documents/secret-talks/talks.db";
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
  await removeSecretTalks();
  files.clear();
});

describe("where a phone keeps its secret talks", () => {
  it("holds the keys in the secure storage and opens the same database with them again", async () => {
    const store = storageOf(account("main"));
    expect((await store.open()).device).toBeUndefined();
    await store.saveDevice(DEVICE);
    files.set(DATABASE, "encrypted");

    expect((await storageOf(account("main")).open()).device).toEqual(DEVICE);
    expect(mockRun[0]).toMatch(/^PRAGMA key = "x'[0-9a-f]{64}'"$/);
    expect(mockRun).toEqual([mockRun[0], mockRun[0]]);
    expect(files.get(DATABASE)).toBe("encrypted");
    expect([...files.keys()]).toEqual([DATABASE]);
  });

  it("starts over with another key when the keys are not this session's, or are gone", async () => {
    const first = storageOf(account("main"));
    await first.open();
    await first.saveDevice(DEVICE);
    files.set(DATABASE, "encrypted");
    mockActive = "other";
    expect((await storageOf(account("other")).open()).device).toBeUndefined();
    expect(mockRun[1]).not.toEqual(mockRun[0]);
    expect(files.get(DATABASE)).toBe("");
  });

  it("writes nothing with an SQLite that cannot encrypt", async () => {
    mockCipher = false;
    await expect(storageOf(account("main")).open()).rejects.toThrow("SQLCipher");
    expect(mockRun).toEqual([]);
  });

  it("opens nothing for an account that left meanwhile", async () => {
    mockActive = "other";
    await expect(storageOf(account("main")).open()).rejects.toThrow("another account");
    expect(await readSecure(SECRET_KEYS)).toBeNull();
    expect(files.size).toBe(0);
  });

  it("keeps what is of the session in use, and removes keys and database of any other", async () => {
    await storageOf(account("main")).open();
    await removeSecretTalks("main");
    expect(await readSecure(SECRET_KEYS)).not.toBeNull();
    expect(files.has(DATABASE)).toBe(true);

    await removeSecretTalks("other");
    expect(await readSecure(SECRET_KEYS)).toBeNull();
    expect(files.size).toBe(0);
  });
});
