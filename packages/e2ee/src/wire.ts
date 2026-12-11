/**
 * The v3 Signal wire format, hand-encoded: the two protobuf messages of
 * `WhisperTextProtocol.proto` (ephemeral key, counters, ciphertext) plus
 * the version byte and the truncated MAC the format wraps them in. Kept
 * dependency-free on purpose — the schema is frozen and tiny.
 */
import { concat, equalsConstantTime, mac } from "./crypto.js";

/** Wire version of both message types (`3 << 4 | 3`). */
export const WIRE_VERSION = 0x33;
const MAC_LENGTH = 8;

// ─────────────────────────────── varint/protobuf ───────────────────────────

function writeVarint(value: number, out: number[]): void {
  let v = value >>> 0;
  while (v >= 0x80) {
    out.push((v & 0x7f) | 0x80);
    v >>>= 7;
  }
  out.push(v);
}

function readVarint(bytes: Uint8Array, at: { i: number }): number {
  let result = 0;
  let shift = 0;
  for (;;) {
    if (at.i >= bytes.length || shift > 35) throw new Error("e2ee: truncated varint");
    const byte = bytes[at.i++] ?? 0;
    result += (byte & 0x7f) * 2 ** shift;
    if ((byte & 0x80) === 0) return result;
    shift += 7;
  }
}

interface Field {
  field: number;
  varint?: number;
  bytes?: Uint8Array;
}

function* readFields(bytes: Uint8Array): Generator<Field> {
  const at = { i: 0 };
  while (at.i < bytes.length) {
    const tag = readVarint(bytes, at);
    const field = tag >>> 3;
    const wire = tag & 7;
    if (wire === 0) {
      yield { field, varint: readVarint(bytes, at) };
    } else if (wire === 2) {
      const length = readVarint(bytes, at);
      if (at.i + length > bytes.length) throw new Error("e2ee: truncated bytes field");
      yield { field, bytes: bytes.subarray(at.i, at.i + length) };
      at.i += length;
    } else if (wire === 5) {
      at.i += 4;
    } else if (wire === 1) {
      at.i += 8;
    } else {
      throw new Error(`e2ee: unsupported wire type ${wire}`);
    }
  }
}

function encode(fields: { field: number; varint?: number; bytes?: Uint8Array }[]): Uint8Array {
  const out: number[] = [];
  for (const { field, varint, bytes } of fields) {
    writeVarint((field << 3) | (bytes !== undefined ? 2 : 0), out);
    if (bytes !== undefined) {
      writeVarint(bytes.length, out);
      for (const b of bytes) out.push(b);
    } else if (varint !== undefined) {
      writeVarint(varint, out);
    }
  }
  return new Uint8Array(out);
}

// ─────────────────────────────── WhisperMessage ────────────────────────────

export interface WhisperMessage {
  ephemeralKey: Uint8Array;
  counter: number;
  previousCounter: number;
  ciphertext: Uint8Array;
}

export function encodeWhisperMessage(message: WhisperMessage): Uint8Array {
  return encode([
    { field: 1, bytes: message.ephemeralKey },
    { field: 2, varint: message.counter },
    { field: 3, varint: message.previousCounter },
    { field: 4, bytes: message.ciphertext },
  ]);
}

export function decodeWhisperMessage(bytes: Uint8Array): WhisperMessage {
  const out: Partial<WhisperMessage> = {};
  for (const f of readFields(bytes)) {
    if (f.field === 1) out.ephemeralKey = f.bytes;
    else if (f.field === 2) out.counter = f.varint;
    else if (f.field === 3) out.previousCounter = f.varint;
    else if (f.field === 4) out.ciphertext = f.bytes;
  }
  if (
    !out.ephemeralKey ||
    out.counter === undefined ||
    out.previousCounter === undefined ||
    !out.ciphertext
  ) {
    throw new Error("e2ee: malformed WhisperMessage");
  }
  return out as WhisperMessage;
}

// ─────────────────────────── PreKeyWhisperMessage ──────────────────────────

export interface PreKeyWhisperMessage {
  registrationId: number;
  preKeyId?: number;
  signedPreKeyId: number;
  baseKey: Uint8Array;
  identityKey: Uint8Array;
  /** The complete whisper wire bytes (version byte + MAC included). */
  message: Uint8Array;
}

export function encodePreKeyWhisperMessage(message: PreKeyWhisperMessage): Uint8Array {
  const fields: { field: number; varint?: number; bytes?: Uint8Array }[] = [
    { field: 2, bytes: message.baseKey },
    { field: 3, bytes: message.identityKey },
    { field: 4, bytes: message.message },
    { field: 5, varint: message.registrationId },
    { field: 6, varint: message.signedPreKeyId },
  ];
  if (message.preKeyId !== undefined) fields.unshift({ field: 1, varint: message.preKeyId });
  return encode(fields);
}

export function decodePreKeyWhisperMessage(bytes: Uint8Array): PreKeyWhisperMessage {
  const out: Partial<PreKeyWhisperMessage> = {};
  for (const f of readFields(bytes)) {
    if (f.field === 1) out.preKeyId = f.varint;
    else if (f.field === 2) out.baseKey = f.bytes;
    else if (f.field === 3) out.identityKey = f.bytes;
    else if (f.field === 4) out.message = f.bytes;
    else if (f.field === 5) out.registrationId = f.varint;
    else if (f.field === 6) out.signedPreKeyId = f.varint;
  }
  if (
    out.baseKey === undefined ||
    out.identityKey === undefined ||
    out.message === undefined ||
    out.registrationId === undefined ||
    out.signedPreKeyId === undefined
  ) {
    throw new Error("e2ee: malformed PreKeyWhisperMessage");
  }
  return out as PreKeyWhisperMessage;
}

// ─────────────────────────────── version + MAC ─────────────────────────────

function checkVersion(bytes: Uint8Array): void {
  const version = bytes[0];
  if (version === undefined || version >> 4 < 3 || (version & 0xf) > 3) {
    throw new Error("e2ee: incompatible message version");
  }
}

/** `0x33 || WhisperMessage protobuf || MAC[0:8]`. */
export function sealWhisper(
  macKey: Uint8Array,
  proto: Uint8Array,
  ourIdentityKey: Uint8Array,
  remoteIdentityKey: Uint8Array,
): Uint8Array {
  const macInput = concat(ourIdentityKey, remoteIdentityKey, new Uint8Array([WIRE_VERSION]), proto);
  return concat(new Uint8Array([WIRE_VERSION]), proto, mac(macKey, macInput, MAC_LENGTH));
}

/** Splits `0x33 || proto || MAC` into its parts and verifies the MAC. */
export function openWhisper(
  bytes: Uint8Array,
  macKey: Uint8Array,
  remoteIdentityKey: Uint8Array,
  ourIdentityKey: Uint8Array,
): Uint8Array {
  checkVersion(bytes);
  if (bytes.length < 1 + 8) throw new Error("e2ee: message too short");
  const proto = bytes.subarray(1, bytes.length - MAC_LENGTH);
  const tag = bytes.subarray(bytes.length - MAC_LENGTH);
  const macInput = concat(remoteIdentityKey, ourIdentityKey, new Uint8Array([WIRE_VERSION]), proto);
  if (!equalsConstantTime(mac(macKey, macInput, MAC_LENGTH), tag)) {
    throw new Error("e2ee: bad message MAC");
  }
  return proto;
}

export function sealPreKeyWhisper(message: PreKeyWhisperMessage): Uint8Array {
  return concat(new Uint8Array([WIRE_VERSION]), encodePreKeyWhisperMessage(message));
}

export function openPreKeyWhisper(bytes: Uint8Array): PreKeyWhisperMessage {
  checkVersion(bytes);
  return decodePreKeyWhisperMessage(bytes.subarray(1));
}
