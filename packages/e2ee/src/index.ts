/**
 * `@tokuly/e2ee`: Signal-protocol end-to-end encryption for Tokuly chat.
 *
 * X3DH opens a session from a peer's published key bundle; the double
 * ratchet encrypts each message into an opaque body. The server only ever
 * stores and forwards those bodies — private keys and plaintext never
 * leave the device. Wire format: the version-3 Signal messages
 * (`0x33 || protobuf || truncated HMAC`, PreKey wrapper on session setup),
 * AES-256-CTR bodies, TextSecure HKDF.
 */

export type { E2eeOptions } from "./client.js";
export { deviceAddress, E2ee, ensureIdentity, SessionEngine } from "./client.js";
export { InMemoryKeyStore } from "./store.js";
export type {
  Ciphertext,
  DeviceBundle,
  E2eeEnvelopeData,
  E2eeKeyStore,
  EnvelopeCopy,
  LocalIdentity,
  PreKeyRecord,
  PublishedBundle,
  SignedPreKeyRecord,
} from "./types.js";
