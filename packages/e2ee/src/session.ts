/**
 * The persisted state of one remote device's sessions: the double-ratchet
 * state of every session the record holds (the open one plus archived
 * ones), serialized as JSON with hex-encoded keys. Same semantics as the
 * reference implementation's `SessionRecord`, in a typed form.
 */
import type { X25519KeyPair } from "./crypto.js";

export const RECORD_VERSION = 1;
/** Archived chains kept for out-of-order messages (per session). */
const OLD_RATCHETS_MAX = 10;
/** Closed sessions kept per device. */
const ARCHIVED_SESSIONS_MAX = 40;

export type ChainType = "sending" | "receiving";

export interface Chain {
  chainType: ChainType;
  /** `counter` of the last derived message key; `key` is gone once closed. */
  chainKey: { counter: number; key?: Uint8Array };
  /** Derived-but-unused message keys, by counter. */
  messageKeys: Map<number, Uint8Array>;
}

export interface Session {
  /** The remote device's registration id (from its bundle / PreKey message). */
  registrationId: number;
  currentRatchet: {
    rootKey: Uint8Array;
    /** Public key (33 bytes, `0x05 || X25519`) of the remote's last ephemeral. */
    lastRemoteEphemeralKey: Uint8Array;
    previousCounter: number;
    /** Our current sending ephemeral (the responder starts on its signed prekey). */
    ephemeralKeyPair: X25519KeyPair;
  };
  indexInfo: {
    /** The remote's X25519 identity public key, `0x05 ||` form (33 bytes). */
    remoteIdentityKey: Uint8Array;
    /** The X25519 public base key of the X3DH exchange, `0x05 ||` form. */
    baseKey: Uint8Array;
    /** Whether the base key is ours (we initiated) or theirs. */
    baseKeyOurs: boolean;
    /** `-1` while open; otherwise when the session was archived (ms). */
    closed: number;
  };
  /** Chains by remote ephemeral public key (hex). */
  chains: Map<string, Chain>;
  oldRatchets: { added: number; key: string }[];
  /** Set on the initiator until the first whisper is answered. */
  pendingPreKey?: { signedKeyId: number; baseKey: Uint8Array; preKeyId?: number };
}

export interface SessionRecord {
  sessions: Map<string, Session>;
}

export function newRecord(): SessionRecord {
  return { sessions: new Map() };
}

// ─────────────────────────────── (de)serialization ─────────────────────────

const HEX = "0123456789abcdef";

export function toHex(bytes: Uint8Array): string {
  let out = "";
  for (const b of bytes) out += HEX[b >> 4]! + HEX[b & 15]!;
  return out;
}

export function fromHex(hex: string): Uint8Array {
  if (hex.length % 2 !== 0) throw new Error("e2ee: odd hex length");
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    const byte = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    if (Number.isNaN(byte)) throw new Error("e2ee: bad hex");
    out[i] = byte;
  }
  return out;
}

const b64 = (bytes: Uint8Array | undefined) => (bytes === undefined ? undefined : toHex(bytes));
const unb64 = (hex: string | undefined) => (hex === undefined ? undefined : fromHex(hex));

interface SerializedChain {
  type: ChainType;
  counter: number;
  key?: string;
  messageKeys: Record<string, string>;
}

interface SerializedSession {
  registrationId: number;
  rootKey: string;
  lastRemoteEphemeralKey: string;
  previousCounter: number;
  ephemeralPrivateKey: string;
  ephemeralPublicKey: string;
  remoteIdentityKey: string;
  baseKey: string;
  baseKeyOurs: boolean;
  closed: number;
  chains: Record<string, SerializedChain>;
  oldRatchets: { added: number; key: string }[];
  pendingPreKey?: { signedKeyId: number; baseKey: string; preKeyId?: number };
}

interface SerializedRecord {
  v: number;
  sessions: Record<string, SerializedSession>;
}

function serializeSession(session: Session): SerializedSession {
  const chains: Record<string, SerializedChain> = {};
  for (const [key, chain] of session.chains) {
    const messageKeys: Record<string, string> = {};
    for (const [counter, mk] of chain.messageKeys) messageKeys[String(counter)] = toHex(mk);
    chains[key] = {
      type: chain.chainType,
      counter: chain.chainKey.counter,
      key: b64(chain.chainKey.key),
      messageKeys,
    };
  }
  return {
    registrationId: session.registrationId,
    rootKey: toHex(session.currentRatchet.rootKey),
    lastRemoteEphemeralKey: toHex(session.currentRatchet.lastRemoteEphemeralKey),
    previousCounter: session.currentRatchet.previousCounter,
    ephemeralPrivateKey: toHex(session.currentRatchet.ephemeralKeyPair.privateKey),
    ephemeralPublicKey: toHex(session.currentRatchet.ephemeralKeyPair.publicKey),
    remoteIdentityKey: toHex(session.indexInfo.remoteIdentityKey),
    baseKey: toHex(session.indexInfo.baseKey),
    baseKeyOurs: session.indexInfo.baseKeyOurs,
    closed: session.indexInfo.closed,
    chains,
    oldRatchets: session.oldRatchets,
    pendingPreKey: session.pendingPreKey && {
      signedKeyId: session.pendingPreKey.signedKeyId,
      baseKey: toHex(session.pendingPreKey.baseKey),
      preKeyId: session.pendingPreKey.preKeyId,
    },
  };
}

function deserializeSession(raw: SerializedSession): Session {
  const chains = new Map<string, Chain>();
  for (const [key, chain] of Object.entries(raw.chains)) {
    const messageKeys = new Map<number, Uint8Array>();
    for (const [counter, mk] of Object.entries(chain.messageKeys)) {
      messageKeys.set(Number(counter), fromHex(mk));
    }
    chains.set(key, {
      chainType: chain.type,
      chainKey: { counter: chain.counter, key: unb64(chain.key) },
      messageKeys,
    });
  }
  return {
    registrationId: raw.registrationId,
    currentRatchet: {
      rootKey: fromHex(raw.rootKey),
      lastRemoteEphemeralKey: fromHex(raw.lastRemoteEphemeralKey),
      previousCounter: raw.previousCounter,
      ephemeralKeyPair: {
        privateKey: fromHex(raw.ephemeralPrivateKey),
        publicKey: fromHex(raw.ephemeralPublicKey),
      },
    },
    indexInfo: {
      remoteIdentityKey: fromHex(raw.remoteIdentityKey),
      baseKey: fromHex(raw.baseKey),
      baseKeyOurs: raw.baseKeyOurs,
      closed: raw.closed,
    },
    chains,
    oldRatchets: raw.oldRatchets,
    pendingPreKey: raw.pendingPreKey && {
      signedKeyId: raw.pendingPreKey.signedKeyId,
      baseKey: fromHex(raw.pendingPreKey.baseKey),
      preKeyId: raw.pendingPreKey.preKeyId,
    },
  };
}

export function serializeRecord(record: SessionRecord): Uint8Array {
  const sessions: Record<string, SerializedSession> = {};
  for (const [key, session] of record.sessions) sessions[key] = serializeSession(session);
  const json: SerializedRecord = { v: RECORD_VERSION, sessions };
  return new TextEncoder().encode(JSON.stringify(json));
}

export function deserializeRecord(bytes: Uint8Array): SessionRecord {
  const json = JSON.parse(new TextDecoder().decode(bytes)) as SerializedRecord;
  if (json.v !== RECORD_VERSION)
    throw new Error(`e2ee: unsupported session record version ${json.v}`);
  const sessions = new Map<string, Session>();
  for (const [key, session] of Object.entries(json.sessions)) {
    sessions.set(key, deserializeSession(session));
  }
  return { sessions };
}

// ─────────────────────────────── record helpers ────────────────────────────

export function getSessionByBaseKey(
  record: SessionRecord,
  baseKey: Uint8Array,
): Session | undefined {
  const session = record.sessions.get(toHex(baseKey));
  if (session?.indexInfo.baseKeyOurs) return undefined;
  return session;
}

export function getOpenSession(record: SessionRecord): Session | undefined {
  for (const session of record.sessions.values()) {
    if (session.indexInfo.closed === -1) return session;
  }
  return undefined;
}

export function haveOpenSession(record: SessionRecord): boolean {
  return getOpenSession(record) !== undefined;
}

/** Sessions to try for an incoming message: closed first, open last. */
export function orderedSessions(record: SessionRecord): Session[] {
  const closed: Session[] = [];
  let open: Session | undefined;
  for (const session of record.sessions.values()) {
    if (session.indexInfo.closed === -1) open = session;
    else closed.push(session);
  }
  closed.sort((a, b) => a.indexInfo.closed - b.indexInfo.closed);
  return open ? [...closed, open] : closed;
}

export function archiveCurrentState(record: SessionRecord): void {
  const open = getOpenSession(record);
  if (open) {
    open.indexInfo.closed = Date.now();
    updateSessionState(record, open);
  }
}

export function updateSessionState(record: SessionRecord, session: Session): void {
  removeOldChains(session);
  record.sessions.set(toHex(session.indexInfo.baseKey), session);
  removeOldSessions(record);
}

function removeOldChains(session: Session): void {
  while (session.oldRatchets.length > OLD_RATCHETS_MAX) {
    let oldest = 0;
    for (let i = 1; i < session.oldRatchets.length; i++) {
      if ((session.oldRatchets[i]?.added ?? 0) < (session.oldRatchets[oldest]?.added ?? 0))
        oldest = i;
    }
    const entry = session.oldRatchets[oldest];
    if (entry) session.chains.delete(entry.key);
    session.oldRatchets.splice(oldest, 1);
  }
}

function removeOldSessions(record: SessionRecord): void {
  while (record.sessions.size > ARCHIVED_SESSIONS_MAX) {
    let oldestKey: string | undefined;
    let oldestClosed = Infinity;
    for (const [key, session] of record.sessions) {
      if (session.indexInfo.closed > -1 && session.indexInfo.closed < oldestClosed) {
        oldestClosed = session.indexInfo.closed;
        oldestKey = key;
      }
    }
    if (oldestKey === undefined) return;
    record.sessions.delete(oldestKey);
  }
}
