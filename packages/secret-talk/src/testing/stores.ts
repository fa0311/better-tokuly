import "fake-indexeddb/auto";
import { IdbStore } from "../idb";
import { MemoryStore, type SecretStore } from "../store";

let accounts = 0;

/** Every storage the engine runs on: its tests run on each. */
export const STORES: Array<[string, () => SecretStore]> = [
  ["memory", () => new MemoryStore()],
  ["IndexedDB", () => new IdbStore(`account-${++accounts}`)],
];
