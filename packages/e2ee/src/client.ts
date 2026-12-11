/**
 * The Signal-protocol engine: X3DH session setup and the double ratchet,
 * following the wire format of libsignal-protocol (version-3 messages:
 * `0x33 || protobuf || truncated HMAC`, PreKey wrapper for session setup).
 *
 * All Diffie-Hellman runs on X25519; inside sessions every public key is
 * carried in its 33-byte wire form (`0x05 || key`). The server never sees
 * any of this — it only stores and forwards the opaque ciphertext bodies.
 */
import {
  aes256CtrDecrypt,
  aes256CtrEncrypt,
  chainStep,
  concat,
  ed25519Sign,
  ed25519Verify,
  equalsConstantTime,
  generateEd25519KeyPair,
  generateX25519KeyPair,
  hkdf3,
  mac,
  messageKeys,
  randomBytes,
  type X25519KeyPair,
  x25519SharedSecret,
} from "./crypto.js";
import {
  archiveCurrentState,
  type Chain,
  deserializeRecord,
  getOpenSession,
  getSessionByBaseKey,
  haveOpenSession,
  newRecord,
  orderedSessions,
  type Session,
  type SessionRecord,
  serializeRecord,
  toHex,
  updateSessionState,
} from "./session.js";
import type {
  Ciphertext,
  DeviceBundle,
  E2eeEnvelopeData,
  E2eeKeyStore,
  EnvelopeCopy,
  LocalIdentity,
  PublishedBundle,
} from "./types.js";
import {
  decodeWhisperMessage,
  encodeWhisperMessage,
  openPreKeyWhisper,
  type PreKeyWhisperMessage,
  sealPreKeyWhisper,
  sealWhisper,
  WIRE_VERSION,
} from "./wire.js";

/** `0x05 || 32-byte X25519 public key` — the form keys take on the wire. */
const WIRE_PREFIX = 0x05;

function wirePub(key: Uint8Array): Uint8Array {
  return key.length === 33 ? key : concat(new Uint8Array([WIRE_PREFIX]), key);
}

function rawPub(key: Uint8Array): Uint8Array {
  return key.length === 33 && key[0] === WIRE_PREFIX ? key.subarray(1) : key;
}

function ecdh(privateKey: Uint8Array, publicKey: Uint8Array): Uint8Array {
  return x25519SharedSecret(privateKey, rawPub(publicKey));
}

/** The address a remote device's sessions are stored under. */
export function deviceAddress(userId: string, deviceId: string): string {
  return `${userId}.${deviceId}`;
}

const MAX_CHAIN_STEPS_AHEAD = 2000;

// ─────────────────────────────── X3DH (initSession) ────────────────────────

interface InitArgs {
  isInitiator: boolean;
  /** Initiator: the X3DH base key. Responder: the consumed one-time prekey (may be absent). */
  ourEphemeralKey?: X25519KeyPair;
  /** Responder: the signed prekey pair. Initiator: unset (the base key doubles). */
  ourSignedKey?: X25519KeyPair;
  theirIdentityPubKey: Uint8Array;
  theirEphemeralPubKey?: Uint8Array;
  theirSignedPubKey?: Uint8Array;
  registrationId: number;
}

async function initSession(identity: LocalIdentity, args: InitArgs): Promise<Session> {
  const isInitiator = args.isInitiator;
  const ourSignedKey = isInitiator ? args.ourEphemeralKey : args.ourSignedKey;
  const theirSignedPubKey = isInitiator ? args.theirSignedPubKey : args.theirEphemeralPubKey;
  if (!ourSignedKey || !theirSignedPubKey) throw new Error("e2ee: invalid session init arguments");
  const ourEphemeralKey = args.ourEphemeralKey;
  const theirEphemeralPubKey = args.theirEphemeralPubKey;

  // DH1..DH4 padded to 32-byte blocks after a 0xFF block, exactly like the
  // reference: the shared secret is 128 or 160 bytes.
  const parts = 4 + (ourEphemeralKey && theirEphemeralPubKey ? 1 : 0);
  const sharedSecret = new Uint8Array(parts * 32).fill(0xff);
  const at = (block: number) => sharedSecret.subarray(block * 32, (block + 1) * 32);

  const dhIdentityTheirs = ecdh(identity.agreement.privateKey, theirSignedPubKey);
  const dhSignedTheirs = ecdh(ourSignedKey.privateKey, args.theirIdentityPubKey);
  const dhSignedSigned = ecdh(ourSignedKey.privateKey, theirSignedPubKey);
  const dhEphemeral =
    ourEphemeralKey && theirEphemeralPubKey
      ? ecdh(ourEphemeralKey.privateKey, theirEphemeralPubKey)
      : undefined;

  // Initiator orders DH1, DH2, DH3(, DH4); responder swaps the first two —
  // the resulting secret is identical on both sides.
  if (isInitiator) {
    at(1).set(dhIdentityTheirs);
    at(2).set(dhSignedTheirs);
  } else {
    at(1).set(dhSignedTheirs);
    at(2).set(dhIdentityTheirs);
  }
  at(3).set(dhSignedSigned);
  if (dhEphemeral) at(4).set(dhEphemeral);

  const [rootKey] = hkdf3(sharedSecret, new Uint8Array(32), "WhisperText");
  if (!rootKey) throw new Error("e2ee: HKDF failed");

  const session: Session = {
    registrationId: args.registrationId,
    currentRatchet: {
      rootKey,
      lastRemoteEphemeralKey: theirSignedPubKey,
      previousCounter: 0,
      // Filled below; the responder keeps its signed prekey here.
      ephemeralKeyPair: ourSignedKey,
    },
    indexInfo: {
      remoteIdentityKey: args.theirIdentityPubKey,
      baseKey: new Uint8Array(),
      baseKeyOurs: isInitiator,
      closed: -1,
    },
    chains: new Map(),
    oldRatchets: [],
  };

  if (isInitiator) {
    session.indexInfo.baseKey = wirePub(ourEphemeralKey!.publicKey);
    const sending = generateX25519KeyPair();
    session.currentRatchet.ephemeralKeyPair = sending;
    await calculateSendingRatchet(session, theirSignedPubKey);
  } else {
    session.indexInfo.baseKey = theirEphemeralPubKey!;
    session.currentRatchet.ephemeralKeyPair = ourSignedKey;
  }
  return session;
}

// ─────────────────────────────── double ratchet ────────────────────────────

function chainMapKey(publicKey: Uint8Array): string {
  return toHex(wirePub(publicKey));
}

function getChain(session: Session, publicKey: Uint8Array): Chain | undefined {
  return session.chains.get(chainMapKey(publicKey));
}

function setChain(session: Session, publicKey: Uint8Array, chain: Chain): void {
  session.chains.set(chainMapKey(publicKey), chain);
}

/** The initiator's first sending chain, keyed by its ratchet ephemeral. */
async function calculateSendingRatchet(session: Session, remoteKey: Uint8Array): Promise<void> {
  const ratchet = session.currentRatchet;
  const sharedSecret = ecdh(ratchet.ephemeralKeyPair.privateKey, remoteKey);
  const [newRoot, chainKey] = hkdf3(sharedSecret, ratchet.rootKey, "WhisperRatchet");
  if (!newRoot || !chainKey) throw new Error("e2ee: HKDF failed");
  setChain(session, ratchet.ephemeralKeyPair.publicKey, {
    messageKeys: new Map(),
    chainKey: { counter: -1, key: chainKey },
    chainType: "sending",
  });
  ratchet.rootKey = newRoot;
}

/** One DH-ratchet step: derives the receiving or sending chain for `remoteKey`. */
async function calculateRatchet(
  session: Session,
  remoteKey: Uint8Array,
  sending: boolean,
): Promise<void> {
  const ratchet = session.currentRatchet;
  const sharedSecret = ecdh(ratchet.ephemeralKeyPair.privateKey, remoteKey);
  const [newRoot, chainKey] = hkdf3(sharedSecret, ratchet.rootKey, "WhisperRatchet");
  if (!newRoot || !chainKey) throw new Error("e2ee: HKDF failed");
  const ephemeralPublicKey = sending ? ratchet.ephemeralKeyPair.publicKey : remoteKey;
  setChain(session, ephemeralPublicKey, {
    messageKeys: new Map(),
    chainKey: { counter: -1, key: chainKey },
    chainType: sending ? "sending" : "receiving",
  });
  ratchet.rootKey = newRoot;
}

async function fillMessageKeys(chain: Chain, counter: number): Promise<void> {
  if (chain.chainKey.counter >= counter) return;
  if (counter - chain.chainKey.counter > MAX_CHAIN_STEPS_AHEAD) {
    throw new Error("e2ee: over 2000 messages into the future");
  }
  if (chain.chainKey.key === undefined) throw new Error("e2ee: chain already closed");
  while (chain.chainKey.counter < counter) {
    const key = chain.chainKey.key;
    if (key === undefined) throw new Error("e2ee: chain already closed");
    const step = chainStep(key);
    chain.messageKeys.set(chain.chainKey.counter + 1, step.messageKey);
    chain.chainKey.key = step.nextChainKey;
    chain.chainKey.counter += 1;
  }
}

/** Steps the ratchet forward when the remote's ephemeral key is new. */
async function maybeStepRatchet(
  session: Session,
  remoteKey: Uint8Array,
  previousCounter: number,
): Promise<void> {
  if (getChain(session, remoteKey) !== undefined) return;
  const ratchet = session.currentRatchet;

  const previousReceiving = getChain(session, ratchet.lastRemoteEphemeralKey);
  if (previousReceiving !== undefined) {
    await fillMessageKeys(previousReceiving, previousCounter);
    delete previousReceiving.chainKey.key;
    session.oldRatchets.push({
      added: Date.now(),
      key: chainMapKey(ratchet.lastRemoteEphemeralKey),
    });
  }

  await calculateRatchet(session, remoteKey, false);

  // Rotate our sending key: the old sending chain becomes receivable-via-skip
  // only through the counter the remote reported.
  const previousSendingKey = chainMapKey(ratchet.ephemeralKeyPair.publicKey);
  const previousSending = session.chains.get(previousSendingKey);
  if (previousSending !== undefined) {
    ratchet.previousCounter = previousSending.chainKey.counter;
    session.chains.delete(previousSendingKey);
  }
  ratchet.ephemeralKeyPair = generateX25519KeyPair();
  await calculateRatchet(session, remoteKey, true);
  ratchet.lastRemoteEphemeralKey = remoteKey;
}

// ─────────────────────────────── the engine ────────────────────────────────

export class SessionEngine {
  constructor(
    private readonly store: E2eeKeyStore,
    private readonly identity: LocalIdentity,
  ) {}

  private ourIdentityWire(): Uint8Array {
    return wirePub(this.identity.agreement.publicKey);
  }

  private async loadRecord(address: string): Promise<SessionRecord> {
    const data = await this.store.getSession(address);
    return data ? deserializeRecord(data) : newRecord();
  }

  private async saveRecord(address: string, record: SessionRecord): Promise<void> {
    await this.store.putSession(address, serializeRecord(record));
  }

  async hasOpenSession(address: string): Promise<boolean> {
    return haveOpenSession(await this.loadRecord(address));
  }

  /** Trust-on-first-use: the first identity key seen wins; changes fail. */
  private async checkIdentity(address: string, identityKey: Uint8Array): Promise<void> {
    const known = await this.store.getIdentityKey(address);
    if (known !== undefined && known.length === identityKey.length) {
      let diff = 0;
      for (let i = 0; i < known.length; i++) diff |= (known[i] ?? 0) ^ (identityKey[i] ?? 0);
      if (diff !== 0) throw new Error("e2ee: identity key changed");
      return;
    }
    if (known !== undefined) throw new Error("e2ee: identity key changed");
  }

  private async rememberIdentity(address: string, identityKey: Uint8Array): Promise<void> {
    await this.store.putIdentityKey(address, identityKey);
  }

  // ── X3DH: the initiator opens a session from a peer's bundle ──

  async processPreKey(address: string, bundle: DeviceBundle): Promise<void> {
    await this.checkIdentity(address, wirePub(bundle.identityKey));
    if (
      !ed25519Verify(bundle.identitySignKey, bundle.signedPrekeyKey, bundle.signedPrekeySignature)
    ) {
      throw new Error("e2ee: signed prekey signature does not verify");
    }
    const baseKey = generateX25519KeyPair();
    const session = await initSession(this.identity, {
      isInitiator: true,
      ourEphemeralKey: baseKey,
      theirIdentityPubKey: wirePub(bundle.identityKey),
      theirEphemeralPubKey: bundle.oneTimePrekey ? wirePub(bundle.oneTimePrekey.key) : undefined,
      theirSignedPubKey: wirePub(bundle.signedPrekeyKey),
      registrationId: bundle.registrationId,
    });
    session.pendingPreKey = {
      signedKeyId: bundle.signedPrekeyId,
      baseKey: wirePub(baseKey.publicKey),
      preKeyId: bundle.oneTimePrekey?.id,
    };
    const record = await this.loadRecord(address);
    archiveCurrentState(record);
    updateSessionState(record, session);
    await this.saveRecord(address, record);
    await this.rememberIdentity(address, wirePub(bundle.identityKey));
  }

  // ── encrypt ──

  /** Encrypts `plaintext` for the open session of `address`. */
  async encryptMessage(address: string, plaintext: Uint8Array): Promise<Ciphertext> {
    const record = await this.loadRecord(address);
    const session = getOpenSession(record);
    if (!session) throw new Error(`e2ee: no session for ${address}`);

    const sendingPub = wirePub(session.currentRatchet.ephemeralKeyPair.publicKey);
    const chain = getChain(session, sendingPub);
    if (chain?.chainType !== "sending")
      throw new Error("e2ee: tried to encrypt on a receiving chain");

    await fillMessageKeys(chain, chain.chainKey.counter + 1);
    const messageKey = chain.messageKeys.get(chain.chainKey.counter);
    if (messageKey === undefined) throw new Error("e2ee: message key missing");
    chain.messageKeys.delete(chain.chainKey.counter);
    const [cipherKey, macKey, ivKey] = messageKeys(messageKey);
    if (!cipherKey || !macKey || !ivKey) throw new Error("e2ee: HKDF failed");

    const counter = chain.chainKey.counter;
    const ciphertext = aes256CtrEncrypt(cipherKey, plaintext, ivKey.subarray(0, 16));
    const proto = encodeWhisperMessage({
      ephemeralKey: sendingPub,
      counter,
      previousCounter: session.currentRatchet.previousCounter,
      ciphertext,
    });
    const body = sealWhisper(
      macKey,
      proto,
      this.ourIdentityWire(),
      session.indexInfo.remoteIdentityKey,
    );

    let result: Ciphertext = { type: "whisper", body };
    if (session.pendingPreKey !== undefined) {
      const pending = session.pendingPreKey;
      const preKeyMessage = {
        registrationId: this.identity.registrationId,
        preKeyId: pending.preKeyId,
        signedPreKeyId: pending.signedKeyId,
        baseKey: pending.baseKey,
        identityKey: this.ourIdentityWire(),
        message: body,
      };
      result = { type: "prekey", body: sealPreKeyWhisper(preKeyMessage) };
      // Only the first message carries the X3DH material; later ones ride
      // the session it opened.
      delete session.pendingPreKey;
    }

    updateSessionState(record, session);
    await this.saveRecord(address, record);
    return result;
  }

  // ── decrypt ──

  /** Decrypts a message of either wire type for `address`. */
  async decryptMessage(
    address: string,
    type: "prekey" | "whisper",
    body: Uint8Array,
  ): Promise<Uint8Array> {
    return type === "prekey"
      ? this.decryptPreKeyMessage(address, body)
      : this.decryptWhisperMessage(address, body);
  }

  private async decryptPreKeyMessage(address: string, body: Uint8Array): Promise<Uint8Array> {
    const preKeyMessage = openPreKeyWhisper(body);
    const record = await this.loadRecord(address);
    await this.processV3(address, record, preKeyMessage);
    const session = getSessionByBaseKey(record, preKeyMessage.baseKey);
    if (!session) throw new Error("e2ee: no session for prekey message");
    const plaintext = await this.doDecryptWhisperMessage(preKeyMessage.message, session);
    updateSessionState(record, session);
    await this.saveRecord(address, record);
    if (preKeyMessage.preKeyId !== undefined) {
      await this.store.removePreKey(preKeyMessage.preKeyId);
    }
    return plaintext;
  }

  /** The responder side of X3DH, run when a PreKey message arrives. */
  private async processV3(
    address: string,
    record: SessionRecord,
    message: PreKeyWhisperMessage,
  ): Promise<void> {
    await this.checkIdentity(address, message.identityKey);
    const preKeyPair =
      message.preKeyId !== undefined ? await this.store.getPreKey(message.preKeyId) : undefined;
    const signedPreKeyPair = await this.store.getSignedPreKey(message.signedPreKeyId);

    if (getSessionByBaseKey(record, message.baseKey) !== undefined) return; // duplicate

    const openSession = getOpenSession(record);
    if (signedPreKeyPair === undefined) {
      // Without our signed prekey we cannot init; an open ratchet may still
      // decrypt the inner whisper, anything else is unrecoverable.
      if (!openSession?.currentRatchet) {
        throw new Error("e2ee: missing signed prekey for PreKeyWhisperMessage");
      }
      return;
    }
    if (openSession !== undefined) archiveCurrentState(record);
    // A missing one-time prekey (already consumed or never stored) still
    // opens the session — just without the fourth DH.

    const session = await initSession(this.identity, {
      isInitiator: false,
      ourEphemeralKey: preKeyPair,
      ourSignedKey: signedPreKeyPair,
      theirIdentityPubKey: message.identityKey,
      theirEphemeralPubKey: message.baseKey,
      registrationId: message.registrationId,
    });
    updateSessionState(record, session);
    await this.rememberIdentity(address, message.identityKey);
  }

  private async decryptWhisperMessage(address: string, body: Uint8Array): Promise<Uint8Array> {
    const record = await this.loadRecord(address);
    if (record.sessions.size === 0) throw new Error(`e2ee: no session for ${address}`);
    const errors: unknown[] = [];
    for (const session of orderedSessions(record)) {
      try {
        const plaintext = await this.doDecryptWhisperMessage(body, session);
        const open = getOpenSession(record);
        if (open && toHex(open.indexInfo.baseKey) !== toHex(session.indexInfo.baseKey)) {
          archiveCurrentState(record);
          session.indexInfo.closed = -1;
        }
        await this.checkIdentity(address, session.indexInfo.remoteIdentityKey);
        await this.rememberIdentity(address, session.indexInfo.remoteIdentityKey);
        updateSessionState(record, session);
        await this.saveRecord(address, record);
        return plaintext;
      } catch (error) {
        if (error instanceof Error && error.name === "MessageCounterError") throw error;
        errors.push(error);
      }
    }
    throw errors[0] ?? new Error("e2ee: decryption failed");
  }

  /** One whisper message against one session state. */
  private async doDecryptWhisperMessage(
    messageBytes: Uint8Array,
    session: Session,
  ): Promise<Uint8Array> {
    if (messageBytes[0] !== WIRE_VERSION)
      throw new Error("e2ee: incompatible WhisperMessage version");
    const protoBytes = messageBytes.subarray(1, messageBytes.length - 8);
    const macTag = messageBytes.subarray(messageBytes.length - 8);
    const message = decodeWhisperMessage(protoBytes);
    const remoteEphemeralKey = message.ephemeralKey;

    await maybeStepRatchet(session, remoteEphemeralKey, message.previousCounter);
    const chain = getChain(session, remoteEphemeralKey);
    if (chain?.chainType !== "receiving") {
      throw new Error("e2ee: tried to decrypt on a sending chain");
    }
    await fillMessageKeys(chain, message.counter);
    const messageKey = chain.messageKeys.get(message.counter);
    if (messageKey === undefined) {
      const error = new Error("e2ee: message key not found (counter repeated or key not filled)");
      error.name = "MessageCounterError";
      throw error;
    }
    chain.messageKeys.delete(message.counter);
    const [cipherKey, macKey, ivKey] = messageKeys(messageKey);
    if (!cipherKey || !macKey || !ivKey) throw new Error("e2ee: HKDF failed");

    const macInput = concat(
      session.indexInfo.remoteIdentityKey,
      this.ourIdentityWire(),
      new Uint8Array([WIRE_VERSION]),
      protoBytes,
    );
    const expected = mac(macKey, macInput, 8);
    if (!equalsConstantTime(expected, macTag)) throw new Error("e2ee: bad message MAC");

    const plaintext = aes256CtrDecrypt(cipherKey, message.ciphertext, ivKey.subarray(0, 16));
    delete session.pendingPreKey;
    return plaintext;
  }
}

// ─────────────────────────────── device identity ───────────────────────────

/** Creates the device identity on first use and returns it. */
export async function ensureIdentity(store: E2eeKeyStore): Promise<LocalIdentity> {
  const existing = await store.getIdentity();
  if (existing) return existing;
  const regBytes = randomBytes(2);
  const identity: LocalIdentity = {
    agreement: generateX25519KeyPair(),
    signing: generateEd25519KeyPair(),
    registrationId: (((regBytes[0] ?? 0) << 8) | (regBytes[1] ?? 0)) & 0x3fff,
  };
  await store.setIdentity(identity);
  return identity;
}

// ─────────────────────────────── public facade ─────────────────────────────

export interface E2eeOptions {
  store: E2eeKeyStore;
  /** This account's user id (addresses are `userId.deviceId`). */
  userId: string;
  /** This device's id, matching the `device_id` of its published bundle. */
  deviceId: string;
  /**
   * Fetches the published device bundles of a user — the app's
   * `E2eeService.GetKeyBundle` call. Called only when a session must be
   * (re)opened; results are cached for the lifetime of this object.
   */
  fetchBundles: (userId: string) => Promise<DeviceBundle[]>;
}

/**
 * The end-to-end encryption facade an app uses: publish this device's key
 * bundle, seal a message for every device of a DM (the peer's devices and
 * this account's own other devices), open what arrives.
 */
export class E2ee {
  private readonly engine: SessionEngine;
  private readonly identity: LocalIdentity;
  private readonly bundleCache = new Map<string, DeviceBundle[]>();

  private constructor(
    private readonly options: E2eeOptions,
    identity: LocalIdentity,
  ) {
    this.identity = identity;
    this.engine = new SessionEngine(options.store, identity);
  }

  static async create(options: E2eeOptions): Promise<E2ee> {
    const identity = await ensureIdentity(options.store);
    return new E2ee(options, identity);
  }

  /** This device's identity, for callers that need the raw keys. */
  get localIdentity(): LocalIdentity {
    return this.identity;
  }

  /**
   * Generates fresh key material and returns the `UploadKeyBundle` payload.
   * Private halves stay in the `KeyStore`; call again to rotate the signed
   * prekey or top up one-time prekeys.
   */
  async publishKeyBundle(oneTimePreKeyCount = 100): Promise<PublishedBundle> {
    const signedPreKey = generateX25519KeyPair();
    // Timestamp-derived ids keep re-published signed prekeys distinct, so a
    // PreKey message addressed to an older one still resolves.
    const signedPrekeyId = Math.floor(Date.now() / 1000) % 0x7fffffff;
    const signature = ed25519Sign(this.identity.signing.privateKey, signedPreKey.publicKey);
    await this.options.store.putSignedPreKey({
      id: signedPrekeyId,
      privateKey: signedPreKey.privateKey,
      publicKey: signedPreKey.publicKey,
      signature,
    });

    const seen = new Set<number>();
    const oneTimePrekeys: { id: number; key: Uint8Array }[] = [];
    for (let i = 0; i < oneTimePreKeyCount; i++) {
      const preKey = generateX25519KeyPair();
      const idBytes = randomBytes(4);
      let id =
        (((idBytes[0] ?? 0) << 24) |
          ((idBytes[1] ?? 0) << 16) |
          ((idBytes[2] ?? 0) << 8) |
          (idBytes[3] ?? 0)) >>>
        0;
      id = id % 0x7fffffff || 1;
      while (seen.has(id)) id = (id % 0x7ffffffe) + 1;
      seen.add(id);
      await this.options.store.putPreKey({
        id,
        privateKey: preKey.privateKey,
        publicKey: preKey.publicKey,
      });
      oneTimePrekeys.push({ id, key: preKey.publicKey });
    }

    return {
      deviceId: this.options.deviceId,
      identityKey: this.identity.agreement.publicKey,
      identitySignKey: this.identity.signing.publicKey,
      registrationId: this.identity.registrationId,
      signedPrekeyId,
      signedPrekeyKey: signedPreKey.publicKey,
      signedPrekeySignature: signature,
      oneTimePrekeys,
    };
  }

  /** Drops the cached bundles of a user (after a rotation, say). */
  invalidateBundles(userId: string): void {
    this.bundleCache.delete(userId);
  }

  private async bundles(userId: string): Promise<DeviceBundle[]> {
    const cached = this.bundleCache.get(userId);
    if (cached) return cached;
    const bundles = await this.options.fetchBundles(userId);
    this.bundleCache.set(userId, bundles);
    return bundles;
  }

  /**
   * Encrypts `plaintext` for a direct conversation with `peerUserId`: one
   * Signal copy per device of the peer plus per own other device, packed
   * into the `Message.e2ee` envelope shape.
   */
  async encryptForPeer(peerUserId: string, plaintext: Uint8Array): Promise<E2eeEnvelopeData> {
    const [peerBundles, ownBundles] = await Promise.all([
      this.bundles(peerUserId),
      this.bundles(this.options.userId),
    ]);
    const targets: { userId: string; bundle: DeviceBundle }[] = [
      ...peerBundles.map((bundle) => ({ userId: peerUserId, bundle })),
      ...ownBundles
        .filter((bundle) => bundle.deviceId !== this.options.deviceId)
        .map((bundle) => ({ userId: this.options.userId, bundle })),
    ];
    if (targets.length === 0) throw new Error("e2ee: no device bundles to encrypt for");

    const ciphertexts: EnvelopeCopy[] = [];
    for (const { userId, bundle } of targets) {
      const address = deviceAddress(userId, bundle.deviceId);
      if (!(await this.engine.hasOpenSession(address))) {
        await this.engine.processPreKey(address, bundle);
      }
      const { type, body } = await this.engine.encryptMessage(address, plaintext);
      ciphertexts.push({ deviceId: bundle.deviceId, type, ciphertext: body });
    }
    return {
      version: 1,
      senderDeviceId: this.options.deviceId,
      senderUserId: this.options.userId,
      ciphertexts,
    };
  }

  /**
   * Opens an envelope that arrived in a DM: picks this device's copy and
   * decrypts it. The sender is taken from the envelope itself, so a copy
   * addressed to one of this account's other devices resolves the same way.
   * Returns `null` when the envelope carries no copy for this device.
   */
  async decryptFromPeer(envelope: E2eeEnvelopeData): Promise<Uint8Array | null> {
    const copy = envelope.ciphertexts.find((c) => c.deviceId === this.options.deviceId);
    if (!copy) return null;
    const address = deviceAddress(envelope.senderUserId, envelope.senderDeviceId);
    return this.engine.decryptMessage(address, copy.type, copy.ciphertext);
  }
}
