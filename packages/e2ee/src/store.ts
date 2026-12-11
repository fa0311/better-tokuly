/**
 * An in-memory [`E2eeKeyStore`]: for tests and for platforms where a
 * synchronous map is enough. Real apps should persist the same records in
 * IndexedDB (web) or SecureStore (mobile) behind the same interface.
 */
import type { E2eeKeyStore, LocalIdentity, PreKeyRecord, SignedPreKeyRecord } from "./types.js";

export class InMemoryKeyStore implements E2eeKeyStore {
  private identity: LocalIdentity | undefined;
  private signedPreKeys = new Map<number, SignedPreKeyRecord>();
  private preKeys = new Map<number, PreKeyRecord>();
  private sessions = new Map<string, Uint8Array>();
  private identities = new Map<string, Uint8Array>();

  async getIdentity(): Promise<LocalIdentity | undefined> {
    return this.identity;
  }

  async setIdentity(identity: LocalIdentity): Promise<void> {
    this.identity = identity;
  }

  async getSignedPreKey(id: number): Promise<SignedPreKeyRecord | undefined> {
    return this.signedPreKeys.get(id);
  }

  async putSignedPreKey(record: SignedPreKeyRecord): Promise<void> {
    this.signedPreKeys.set(record.id, record);
  }

  async getPreKey(id: number): Promise<PreKeyRecord | undefined> {
    return this.preKeys.get(id);
  }

  async putPreKey(record: PreKeyRecord): Promise<void> {
    this.preKeys.set(record.id, record);
  }

  async removePreKey(id: number): Promise<void> {
    this.preKeys.delete(id);
  }

  async getSession(address: string): Promise<Uint8Array | undefined> {
    return this.sessions.get(address);
  }

  async putSession(address: string, data: Uint8Array): Promise<void> {
    this.sessions.set(address, data);
  }

  async getIdentityKey(address: string): Promise<Uint8Array | undefined> {
    return this.identities.get(address);
  }

  async putIdentityKey(address: string, key: Uint8Array): Promise<void> {
    this.identities.set(address, key);
  }
}
