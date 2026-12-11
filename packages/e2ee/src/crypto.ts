/**
 * The cryptographic primitives the Signal wire format is built from:
 * X25519 for every Diffie-Hellman, Ed25519 for the signed prekey,
 * HMAC-SHA256 for the chain KDF and message MACs, AES-256-CTR for the
 * message body, and the TextSecure HKDF variant for the ratchet steps.
 * Everything is pure TypeScript through @noble — no WebCrypto, no DOM —
 * so the same code runs on web, mobile and in tests.
 */
import { ctr } from "@noble/ciphers/aes.js";
import { ed25519, x25519 } from "@noble/curves/ed25519.js";
import { hmac } from "@noble/hashes/hmac.js";
import { sha256 } from "@noble/hashes/sha2.js";

export function randomBytes(length: number): Uint8Array {
  const crypto = globalThis.crypto;
  if (!crypto?.getRandomValues) {
    throw new Error("e2ee: crypto.getRandomValues is not available (polyfill it on this platform)");
  }
  const out = new Uint8Array(length);
  crypto.getRandomValues(out);
  return out;
}

export function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

export function equalsConstantTime(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

// ─────────────────────────────── curve keys ───────────────────────────────

/** An X25519 key pair: 32-byte private scalar, 32-byte public key. */
export interface X25519KeyPair {
  privateKey: Uint8Array;
  publicKey: Uint8Array;
}

export function generateX25519KeyPair(): X25519KeyPair {
  const privateKey = randomBytes(32);
  return { privateKey, publicKey: x25519.getPublicKey(privateKey) };
}

/** X25519 shared secret; rejects the all-zero result of a low-order point. */
export function x25519SharedSecret(privateKey: Uint8Array, publicKey: Uint8Array): Uint8Array {
  const shared = x25519.getSharedSecret(privateKey, publicKey);
  if (shared.every((b) => b === 0)) throw new Error("e2ee: X25519 shared secret is all zero");
  return shared;
}

/** An Ed25519 signing key pair: 32-byte seed, 32-byte public key. */
export interface Ed25519KeyPair {
  privateKey: Uint8Array;
  publicKey: Uint8Array;
}

export function generateEd25519KeyPair(): Ed25519KeyPair {
  const privateKey = randomBytes(32);
  return { privateKey, publicKey: ed25519.getPublicKey(privateKey) };
}

export function ed25519Sign(privateKey: Uint8Array, message: Uint8Array): Uint8Array {
  return ed25519.sign(message, privateKey);
}

export function ed25519Verify(
  publicKey: Uint8Array,
  message: Uint8Array,
  signature: Uint8Array,
): boolean {
  try {
    return ed25519.verify(signature, message, publicKey);
  } catch {
    return false;
  }
}

// ─────────────────────────────── KDF and MAC ───────────────────────────────

export function hmacSha256(key: Uint8Array, data: Uint8Array): Uint8Array {
  return hmac(sha256, key, data);
}

const INFO_ENCODER = new TextEncoder();

/**
 * The TextSecure HKDF (RFC 5869 shape, three 32-byte outputs):
 * `PRK = HMAC(salt, input)`, then `T(n) = HMAC(PRK, T(n-1) || info || n)`.
 * `salt` must be 32 bytes; returns `[T1, T2, T3]`.
 */
export function hkdf3(
  input: Uint8Array,
  salt: Uint8Array,
  info: string,
): [Uint8Array, Uint8Array, Uint8Array] {
  if (salt.length !== 32) throw new Error("e2ee: HKDF salt must be 32 bytes");
  const prk = hmacSha256(salt, input);
  const infoBytes = INFO_ENCODER.encode(info);
  const t1 = hmacSha256(prk, concat(infoBytes, new Uint8Array([1])));
  const t2 = hmacSha256(prk, concat(t1, infoBytes, new Uint8Array([2])));
  const t3 = hmacSha256(prk, concat(t2, infoBytes, new Uint8Array([3])));
  return [t1, t2, t3];
}

/**
 * The chain-step KDF of the symmetric ratchet: `HMAC(chainKey, 0x01)` is the
 * message key, `HMAC(chainKey, 0x02)` the next chain key.
 */
export function chainStep(chainKey: Uint8Array): {
  messageKey: Uint8Array;
  nextChainKey: Uint8Array;
} {
  return {
    messageKey: hmacSha256(chainKey, new Uint8Array([1])),
    nextChainKey: hmacSha256(chainKey, new Uint8Array([2])),
  };
}

/** Message keys expanded for one message: `[cipherKey, macKey, ivKey]`. */
export function messageKeys(messageKey: Uint8Array): [Uint8Array, Uint8Array, Uint8Array] {
  return hkdf3(messageKey, new Uint8Array(32), "WhisperMessageKeys");
}

/**
 * AES-256-CTR — the message body cipher of the wire format (the same choice
 * modern libsignal makes). `iv` is the first 16 bytes of the third
 * message-key output and doubles as the counter block.
 */
export function aes256CtrEncrypt(
  key: Uint8Array,
  plaintext: Uint8Array,
  iv: Uint8Array,
): Uint8Array {
  return ctr(key, iv).encrypt(plaintext);
}

export function aes256CtrDecrypt(
  key: Uint8Array,
  ciphertext: Uint8Array,
  iv: Uint8Array,
): Uint8Array {
  return ctr(key, iv).decrypt(ciphertext);
}

/** HMAC-SHA256 truncated to `length` bytes, as the wire format uses it. */
export function mac(key: Uint8Array, data: Uint8Array, length: number): Uint8Array {
  return hmacSha256(key, data).subarray(0, length);
}
