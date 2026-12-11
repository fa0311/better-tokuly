/**
 * The storage contract of `@tokuly/e2ee`: everything the protocol needs to
 * persist, as plain async operations. Apps back it with IndexedDB (web),
 * SecureStore (mobile) or memory (tests); the package itself never touches
 * a platform API.
 *
 * Keys are `Uint8Array`; records are JSON-serializable shapes so a store
 * can persist them verbatim.
 */

/** This device's long-term identity, created once and kept forever. */
export interface LocalIdentity {
  /** The X25519 identity key pair used for every Diffie-Hellman. */
  agreement: { privateKey: Uint8Array; publicKey: Uint8Array };
  /** The Ed25519 key pair that signs the signed prekey. */
  signing: { privateKey: Uint8Array; publicKey: Uint8Array };
  /** Identifies this device's registrations to peers (14 bits). */
  registrationId: number;
}

/** A stored one-time prekey pair (private half stays on the device). */
export interface PreKeyRecord {
  id: number;
  privateKey: Uint8Array;
  publicKey: Uint8Array;
}

/** A stored signed prekey pair plus the signature peers verify. */
export interface SignedPreKeyRecord {
  id: number;
  privateKey: Uint8Array;
  publicKey: Uint8Array;
  signature: Uint8Array;
}

export interface E2eeKeyStore {
  /** The device identity, or `undefined` before the first publish. */
  getIdentity(): Promise<LocalIdentity | undefined>;
  setIdentity(identity: LocalIdentity): Promise<void>;

  getSignedPreKey(id: number): Promise<SignedPreKeyRecord | undefined>;
  putSignedPreKey(record: SignedPreKeyRecord): Promise<void>;

  getPreKey(id: number): Promise<PreKeyRecord | undefined>;
  putPreKey(record: PreKeyRecord): Promise<void>;
  removePreKey(id: number): Promise<void>;

  /** The serialized session record of a remote device (`userId.deviceId`). */
  getSession(address: string): Promise<Uint8Array | undefined>;
  putSession(address: string, data: Uint8Array): Promise<void>;

  /**
   * The identity key last seen for a remote device — the trust-on-first-use
   * anchor. `undefined` means the device was never seen (first contact is
   * trusted and recorded by `putIdentityKey`).
   */
  getIdentityKey(address: string): Promise<Uint8Array | undefined>;
  putIdentityKey(address: string, key: Uint8Array): Promise<void>;
}

/**
 * A peer device's public key bundle, as `E2eeService.GetKeyBundle`
 * returns it. All Diffie-Hellman public keys are raw 32-byte X25519 keys.
 */
export interface DeviceBundle {
  deviceId: string;
  /** 32-byte X25519 public identity key. */
  identityKey: Uint8Array;
  /** 32-byte Ed25519 public signing key. */
  identitySignKey: Uint8Array;
  registrationId: number;
  signedPrekeyId: number;
  /** 32-byte X25519 public signed-prekey key. */
  signedPrekeyKey: Uint8Array;
  /** 64-byte Ed25519 signature of `signedPrekeyKey` by `identitySignKey`. */
  signedPrekeySignature: Uint8Array;
  /** The one-time prekey this fetch consumed, when the device had one. */
  oneTimePrekey?: { id: number; key: Uint8Array };
}

/** The public half of `publishKeyBundle`, shaped for `UploadKeyBundle`. */
export interface PublishedBundle {
  deviceId: string;
  identityKey: Uint8Array;
  identitySignKey: Uint8Array;
  registrationId: number;
  signedPrekeyId: number;
  signedPrekeyKey: Uint8Array;
  signedPrekeySignature: Uint8Array;
  oneTimePrekeys: { id: number; key: Uint8Array }[];
}

/** What `encryptMessage` produced: the wire body plus its Signal type. */
export interface Ciphertext {
  /** `"prekey"` for the first message of a session, `"whisper"` after. */
  type: "prekey" | "whisper";
  body: Uint8Array;
}

/** One recipient device's copy inside a message envelope. */
export interface EnvelopeCopy {
  deviceId: string;
  type: "prekey" | "whisper";
  ciphertext: Uint8Array;
}

/** The `Message.e2ee` payload: one copy per device that should read it. */
export interface E2eeEnvelopeData {
  version: 1;
  senderDeviceId: string;
  /** The sending account — needed to find the session of `senderDeviceId`. */
  senderUserId: string;
  ciphertexts: EnvelopeCopy[];
}
