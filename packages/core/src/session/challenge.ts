import { errorReason, identity } from "@tokuly/api";

/**
 * The challenge a server may put in front of sign-up, the password reset
 * mail and a sign-in after repeated failures (`AuthService.GetChallenge`).
 * The one kind is a proof of work (ALTCHA, proof-of-work v2, iterated
 * SHA-256): the device computes for a moment, nobody is shown anything.
 *
 * Its own entry of the package (`@tokuly/core/session/challenge`), and the
 * hash loads when a challenge is solved: a server that asks for nothing
 * costs the sign-in screens nothing.
 */

/** The challenge as the server hands it out (the fields the work needs; the rest is sent back untouched). */
type ProofOfWork = {
  parameters: {
    algorithm: string;
    cost: number;
    keyLength: number;
    keyPrefix: string;
    nonce: string;
    salt: string;
  };
};

/** No honest challenge asks for more: a server that does is not waited for. */
const MOST_TRIES = 50_000_000;
/** The screen gets a turn at least this often while the work runs. */
const SLICE_MS = 12;

function bytesOf(hex: string): Uint8Array {
  if (hex.length % 2 !== 0 || /[^0-9a-f]/i.test(hex)) throw new Error("challenge: not hex");
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++)
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}

function hexOf(bytes: Uint8Array): string {
  let hex = "";
  for (const byte of bytes) hex += byte.toString(16).padStart(2, "0");
  return hex;
}

/**
 * Solves a proof-of-work challenge and returns the answer as the server
 * takes it (`challenge_response`). The key of a counter is SHA-256 applied
 * `cost` times to salt, nonce and the counter (four big-endian bytes); the
 * answer is the first counter whose key starts with `keyPrefix`. `pause`
 * hands the thread back between slices of work so the screen stays alive.
 */
export async function solveProofOfWork(
  challengeJson: string,
  pause: () => Promise<void> = () => new Promise((resolve) => setTimeout(resolve, 0)),
): Promise<string> {
  const challenge = JSON.parse(challengeJson) as ProofOfWork;
  const { algorithm, cost, keyLength, keyPrefix, nonce, salt } = challenge.parameters;
  if (algorithm.toUpperCase() !== "SHA-256")
    throw new Error(`challenge: ${algorithm} is not known`);
  const prefix = bytesOf(keyPrefix);
  const saltBytes = bytesOf(salt);
  const nonceBytes = bytesOf(nonce);
  const input = new Uint8Array(saltBytes.length + nonceBytes.length + 4);
  input.set(saltBytes);
  input.set(nonceBytes, saltBytes.length);
  const counterAt = new DataView(input.buffer, saltBytes.length + nonceBytes.length, 4);
  const rounds = Math.max(1, cost);
  const { sha256 } = await import("@noble/hashes/sha2.js");

  let sliceStarted = Date.now();
  for (let counter = 0; counter < MOST_TRIES; counter++) {
    counterAt.setUint32(0, counter, false);
    let key = sha256(input);
    for (let round = 1; round < rounds; round++) key = sha256(key);
    let matches = true;
    for (let i = 0; i < prefix.length; i++) {
      if (key[i] !== prefix[i]) {
        matches = false;
        break;
      }
    }
    if (matches) {
      const derivedKey = hexOf(key.subarray(0, Math.min(keyLength, key.length)));
      return JSON.stringify({ challenge, solution: { counter, derivedKey } });
    }
    if (counter % 1024 === 1023 && Date.now() - sliceStarted >= SLICE_MS) {
      await pause();
      sliceStarted = Date.now();
    }
  }
  throw new Error("challenge: no answer found");
}

/** What `AuthService.GetChallenge` answers. */
type Asked = { kind: identity.ChallengeKind; pow: string };

/**
 * Runs `call` (a sign-up, a sign-in, a reset request) and, when the server
 * answers that it wants a challenge answered first, asks for one
 * (`getChallenge`), answers it and runs `call` again with the answer. A
 * server that asks for nothing costs nothing: the first call goes through.
 */
export async function withChallenge<T>(
  call: (challengeResponse: string) => Promise<T>,
  getChallenge: () => Promise<Asked>,
): Promise<T> {
  try {
    return await call("");
  } catch (error) {
    if (errorReason(error) !== "CHALLENGE_REQUIRED") throw error;
    const asked = await getChallenge();
    // A kind this version does not know cannot be answered: the server's refusal stands.
    if (asked.kind !== identity.ChallengeKind.POW) throw error;
    return call(await solveProofOfWork(asked.pow));
  }
}
