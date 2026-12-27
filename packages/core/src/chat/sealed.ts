/**
 * How large a file of a secret talk is once it is encrypted: `aes128gcm` of RFC 8188, as
 * `@tokuly/secret-talk/files` writes it. A header, then records of `RECORD_BYTES`, the last one
 * shorter. Here, so that a composer can tell what fits without loading the cryptography.
 */

/** A record as it is stored; what a device holds of a file in memory at a time. */
export const RECORD_BYTES = 1024 * 1024;
/** The salt (16), the record size (4) and the length of a key's name (1), which is empty. */
const HEADER_BYTES = 21;
/** What a record has beside the content: the delimiter (1) and GCM's tag (16). */
const RECORD_EXTRA = 17;
const RECORD_CONTENT = RECORD_BYTES - RECORD_EXTRA;

/** The size of `content` bytes, encrypted. A last record follows a full one, also with nothing in it. */
export const sealedSize = (content: number): number =>
  HEADER_BYTES + content + RECORD_EXTRA * (Math.floor(content / RECORD_CONTENT) + 1);

/** The most a file may have so that it takes no more than `sealed` bytes, encrypted; 0 when nothing fits. */
export function contentWithin(sealed: number): number {
  const records = sealed - HEADER_BYTES;
  const full = Math.floor(records / RECORD_BYTES);
  const last = records - full * RECORD_BYTES - RECORD_EXTRA;
  // No room for the last record: the one before it is the last, and is not full.
  return Math.max(0, full * RECORD_CONTENT + (last >= 0 ? last : -1));
}
