import "fake-indexeddb/auto";
import { IdbStore } from "@tokuly/secret-talk/idb";
import { IDBFactory } from "fake-indexeddb";
import { beforeEach, expect, it, vi } from "vitest";
import { create } from "zustand";
import { sweepSecretStores } from "./secret-stores";

const { session, device, owed } = vi.hoisted(() => ({
  session: {} as { setState(next: { state: object }): void },
  /** The accounts the server says this browser has, as `ListDeviceAccounts` does. */
  device: {
    list: vi.fn(async (): Promise<{ accounts: object[] }> => ({ accounts: [] })),
  },
  owed: { read: vi.fn((): object | null => null) },
}));
vi.mock("#/stores/session", () => {
  const useSessionStore = create(() => ({ state: { status: "signedOut" } as object }));
  Object.assign(session, useSessionStore);
  return { useSessionStore };
});
vi.mock("./api", () => ({ authClient: () => ({ listDeviceAccounts: device.list }) }));
vi.mock("./owed-sign-out", () => ({ owedSignOut: owed }));

const signedIn = (userId: string, sessionId: string) =>
  session.setState({ state: { status: "signedIn", sessionId, me: { user: { id: userId } } } });
const onDevice = (...accounts: Array<[userId: string, sessionId: string]>) =>
  device.list.mockImplementation(async () => ({
    accounts: accounts.map(([id, sessionId]) => ({ user: { id }, sessionId })),
  }));

/** A store as an account's device leaves it; one of 0.3.0-rc.11 says no session. */
async function talked(userId: string, sessionId?: string): Promise<IdbStore> {
  const store = new IdbStore(userId);
  await store.write([
    ["device", { id: `d-${userId}`, session: sessionId }],
    ["plain/t/m", "ひみつ"],
  ]);
  return store;
}
const left = async () =>
  (await indexedDB.databases()).map(({ name }) => name?.replace("tokuly-secret-", "")).sort();

beforeEach(() => {
  vi.stubGlobal("indexedDB", new IDBFactory());
  session.setState({ state: { status: "signedOut" } });
  owed.read.mockReturnValue(null);
  device.list.mockClear();
  onDevice();
});

it("deletes what a sign-out left behind, and leaves the account that is still signed in here", async () => {
  await (await talked("aoi", "s-aoi")).close();
  await (await talked("ren", "s-ren")).close();
  onDevice(["ren", "s-ren"]);
  await sweepSecretStores();
  expect(await left()).toEqual(["ren"]);
  const kept = new IdbStore("ren");
  expect(await kept.get("plain/t/m")).toBe("ひみつ");
});

it("does so when another account is the one signed in, also of a store that says no session", async () => {
  for (const [userId, sessionId] of [["aoi"], ["ren", "s-ren"], ["mio"]] as const)
    await (await talked(userId, sessionId)).close();
  signedIn("ren", "s-ren");
  onDevice(["ren", "s-ren"], ["mio", "s-mio"]);
  await sweepSecretStores();
  expect(await left()).toEqual(["mio", "ren"]);
});

it("deletes an account's store of an earlier session, without asking the server", async () => {
  await (await talked("aoi", "s-before")).close();
  signedIn("aoi", "s-now");
  await sweepSecretStores();
  expect(await left()).toEqual([]);
  expect(device.list).not.toHaveBeenCalled();
});

it("asks nobody where only the account signed in has a store", async () => {
  await (await talked("aoi", "s-aoi")).close();
  signedIn("aoi", "s-aoi");
  await sweepSecretStores();
  expect(await left()).toEqual(["aoi"]);
  expect(device.list).not.toHaveBeenCalled();
});

it("deletes nothing the server did not answer for", async () => {
  await (await talked("aoi", "s-aoi")).close();
  owed.read.mockReturnValue({});
  await sweepSecretStores();
  expect(device.list).not.toHaveBeenCalled();
  owed.read.mockReturnValue(null);
  device.list.mockRejectedValueOnce(new Error("away"));
  await expect(sweepSecretStores()).rejects.toThrow("away");
  expect(await left()).toEqual(["aoi"]);
});

it("leaves the store of an account that signed in while the server was asked", async () => {
  await (await talked("aoi", "s-before")).close();
  device.list.mockImplementationOnce(async () => {
    await (await talked("aoi", "s-now")).close();
    return { accounts: [] };
  });
  await sweepSecretStores();
  expect(await left()).toEqual(["aoi"]);
});

it("is not held up by a page that still has the store open", async () => {
  const open = await talked("aoi", "s-aoi");
  await sweepSecretStores();
  expect(await left()).toEqual([]);
  expect(open.broken).toBe(true);
});
