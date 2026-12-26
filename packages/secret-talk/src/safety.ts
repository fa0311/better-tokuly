/**
 * The safety number of a secret talk: what two people compare, phone beside phone, to know that both
 * encrypt to the same devices with the same keys, so that nobody (the server above all) put one in.
 *
 * It is a fingerprint of every leaf of the group's tree, so it stays while the devices stay (keys
 * refreshed weekly, a group started over) and changes when one comes, goes or is replaced. MLS's own
 * `epoch_authenticator` (RFC 9420, section 8.7) says more, that nobody is impersonated in this very
 * epoch, but is another one after every commit, so a comparison would be void within the week.
 *
 * Shown as Signal shows its own: 60 digits in groups of five, each five bytes of a SHA-512 modulo
 * 100,000. All 60 are one fingerprint of the whole group: whoever sits between two people chooses the
 * keys on both sides, so what counts is how hard two equal ones are to find, which is about 2^100
 * tries for 199 bits and would be 2^50 for half of them.
 */

export interface SafetyLeaf {
  /** Whose device it is, as the leaf's credential says it. */
  identity: Uint8Array;
  signatureKey: Uint8Array;
}

export interface SafetyNumber {
  digits: string;
  /** What a phone needs to scan: the digits, of which talk they are, and the format's version. */
  code: string;
}

export type SafetyCode =
  | { kind: "code"; talk: string; digits: string }
  /** A safety number of another version of the format: never compared. */
  | { kind: "version" }
  /** Not a safety number at all. */
  | { kind: "unknown" };

const VERSION = 1;
const GROUPS = 12;
const PREFIX = "TOKULY-SAFETY";
const text = new TextEncoder();

/** SHA-512 over the parts, each with its length before it, so no two lists of parts read alike. */
async function digest(...parts: Uint8Array[]): Promise<Uint8Array> {
  const all = new Uint8Array(parts.reduce((size, part) => size + 4 + part.length, 0));
  const view = new DataView(all.buffer);
  let at = 0;
  for (const part of parts) {
    view.setUint32(at, part.length);
    all.set(part, at + 4);
    at += 4 + part.length;
  }
  return new Uint8Array(await crypto.subtle.digest("SHA-512", all));
}

const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

function compareBytes(a: Uint8Array, b: Uint8Array): number {
  const [x, y] = [hex(a), hex(b)];
  return x < y ? -1 : x > y ? 1 : 0;
}

/** Five bytes modulo 100,000: 40 bits, which a number holds exactly. */
function fiveDigits(bytes: Uint8Array): string {
  const value = bytes.reduce((sum, byte) => sum * 256 + byte, 0);
  return String(value % 100_000).padStart(5, "0");
}

/** The number of a talk whose group has these leaves, in whatever order the tree holds them. */
export async function safetyNumber(
  conversationId: string,
  leaves: readonly SafetyLeaf[],
): Promise<SafetyNumber> {
  const talkId = text.encode(conversationId);
  const each = await Promise.all(leaves.map((leaf) => digest(leaf.identity, leaf.signatureKey)));
  const hash = await digest(
    text.encode(`tokuly secret talk safety number ${VERSION}`),
    talkId,
    ...each.sort(compareBytes),
  );
  const digits = Array.from({ length: GROUPS }, (_, i) =>
    fiveDigits(hash.subarray(i * 5, i * 5 + 5)),
  ).join("");
  // Tells the talk apart from another one without naming it.
  const talk = hex(
    (await digest(text.encode(`tokuly secret talk ${VERSION}`), talkId)).subarray(0, 8),
  ).toUpperCase();
  return { digits, code: `${PREFIX}:${VERSION}:${talk}:${digits}` };
}

/** What a scanned text is. */
export function readSafetyCode(scanned: string): SafetyCode {
  const [prefix, version, talk = "", digits = "", ...rest] = scanned.split(":");
  if (prefix !== PREFIX || !version || !/^[1-9]\d{0,3}$/.test(version)) return { kind: "unknown" };
  if (Number(version) !== VERSION) return { kind: "version" };
  if (rest.length || !/^[0-9A-F]{16}$/.test(talk) || !/^\d{60}$/.test(digits))
    return { kind: "unknown" };
  return { kind: "code", talk, digits };
}

/** The digits as people read them to each other. */
export function digitGroups(digits: string): string[] {
  return digits.match(/\d{5}/g) ?? [];
}
