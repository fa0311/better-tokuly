/**
 * What a secret talk's messages carry inside their encryption. The server only
 * sees the ciphertext; the kinds below are what the two people's clients make
 * of it. Edits and reactions travel as messages of their own (sent as
 * "control" messages: they notify no one and never count as unread) that point
 * at the message they change.
 */
import { base64Decode, base64Encode } from "@bufbuild/protobuf/wire";
import { hmac } from "@noble/hashes/hmac.js";
import { sha256 } from "@noble/hashes/sha2.js";
import * as v from "valibot";

/** A stamp as the sender saw it. Receivers check its pictures' origin before showing them. */
export interface StampPayload {
  id: string;
  packId: string;
  name: string;
  imageUrl: string;
  animationUrl: string;
  format: number;
  width: number;
  height: number;
}

/**
 * A file outside the message, encrypted: `ExternalPart` of the MIMI content format
 * (draft-ietf-mimi-content-10, section 4.5), with its fields and their names. The draft writes them
 * in CBOR; this payload is JSON, so byte strings are base64 here. `url` holds the upload's ID: the
 * address itself is asked of the server each time, and only for a while there.
 */
interface AnyPart {
  contentType: string;
  url: string;
  /** Never: the file is there as long as the message is. */
  expires: 0;
  /** Bytes of the content, before it was encrypted. */
  size: number;
  /** SHA-256, by its number in the IANA registry of named hash algorithms. */
  hashAlg: 1;
  /** The hash of what is stored at the address: the encrypted bytes. */
  contentHash: string;
  description: "";
  filename: string;
}

/**
 * A file encrypted in records, as every one is sent. The draft knows one AEAD call for a file, so in
 * place of its `encAlg`, `nonce` and `aad` stands the content coding, by its name in the IANA registry.
 */
export interface PiecedPart extends AnyPart {
  /** RFC 8188. */
  contentEncoding: "aes128gcm";
  /** The input keying material: 16 random bytes, for this file alone. */
  key: string;
}

/** A file encrypted by one call, as the draft has it: from before they went in records. Only read. */
export interface WholePart extends AnyPart {
  /** AES-128-GCM, by its number in the IANA registry of AEAD algorithms. */
  encAlg: 1;
  key: string;
  nonce: string;
  aad: "";
}

export type ExternalPart = PiecedPart | WholePart;

export type MediaKind = "image" | "video" | "audio" | "file";

/** A photo, video, voice message or file, and what is shown of it before it is there. */
export interface MediaItem<Part = ExternalPart> {
  kind: MediaKind;
  file: Part;
  /** A small picture of a photo or a video. */
  preview?: Part;
  /** As it is shown, turned the right way up. */
  width?: number;
  height?: number;
  /** Seconds. */
  duration?: number;
  /** The peaks of a voice message (0-255), base64. */
  waveform?: string;
}

export type Payload<Part = ExternalPart> =
  | { t: "text"; text: string; reply?: string }
  | { t: "media"; text: string; items: MediaItem<Part>[]; reply?: string }
  | { t: "stamp"; stamp: StampPayload; reply?: string }
  | { t: "edit"; target: string; text: string }
  | { t: "react"; target: string; emoji: string; add: boolean };

/**
 * A file as `said` names it: with the hash of its key in the key's place, so that a report can show
 * what was said without giving the files away.
 */
export type SaidPart = (Omit<PiecedPart, "key"> | Omit<WholePart, "key">) & {
  /** SHA-256 of the 16 bytes of the key. */
  keyHash: string;
};

/** What opens the commitment of one message: a report hands it to the server (`OpenedMessage`). */
export interface Opening {
  /** The message as its sender committed to it, to the byte. */
  said: string;
  /** Base64. */
  salt: string;
}

/** A sanity bound on received text; the composer keeps to `Capabilities.max_text_length`. */
const MAX_TEXT = 20_000;
const MAX_FIELD = 2048;

/** Whether two byte strings are the same; neither is a secret here. */
export function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  return a.length === b.length && a.every((byte, i) => byte === b[i]);
}

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

/** True for the kinds that change another message instead of being one. */
export function isControl(payload: Payload): boolean {
  return payload.t === "edit" || payload.t === "react";
}

/** The IDs of the uploads a message names, as the server is told them. */
export function assetsOf(payload: Payload): string[] {
  if (payload.t !== "media") return [];
  return payload.items.flatMap(({ file, preview }) =>
    preview ? [file.url, preview.url] : [file.url],
  );
}

/** The part of a message that is the upload `assetId`. */
export function partOf(payload: Payload, assetId: string): ExternalPart | undefined {
  if (payload.t !== "media") return undefined;
  return payload.items
    .flatMap(({ file, preview }) => (preview ? [file, preview] : [file]))
    .find((part) => part.url === assetId);
}

/** The most of `said` the server takes in a report, in bytes: a longer one could not be reported. */
const MAX_SAID = 65_536;
const SALT_BYTES = 16;
const TAG_BYTES = 32;
/**
 * What the message's authenticated data begins with: the "Safe AAD" of
 * draft-ietf-mls-extensions-10 (section 4.9) holding one item, of 35 bytes, whose component is
 * 0x8020 (from the range for private use) and whose data, of 32 bytes, is the commitment.
 */
const AAD_HEAD = Uint8Array.of(35, 0x80, 0x20, TAG_BYTES);

/** The bytes of a text as it is sent. */
export const bytesIn = (text: string): number => encoder.encode(text).length;

/** Half of a character: UTF-8 has no bytes for it, and other readers of JSON refuse it. */
const LONE_SURROGATE = /[\ud800-\udfff]/gu;

const hashOfKey = (key: string): string => base64Encode(sha256(base64Decode(key)));

const commitment = (said: string, salt: Uint8Array): Uint8Array =>
  Uint8Array.of(...AAD_HEAD, ...hmac(sha256, salt, encoder.encode(said)));

/** `payload` with each of its files put through `change`, the file of an item before its preview. */
function withParts<From, To>(payload: Payload<From>, change: (part: From) => To): Payload<To> {
  if (payload.t !== "media") return payload;
  return {
    ...payload,
    items: payload.items.map(({ file, preview, ...shown }) => ({
      ...shown,
      file: change(file),
      ...(preview ? { preview: change(preview) } : {}),
    })),
  };
}

/** What `payload` says, without its files' keys. */
export function saidOf(payload: Payload): string {
  const said = withParts(payload, ({ key, ...part }) => ({ ...part, keyHash: hashOfKey(key) }));
  return JSON.stringify(said, (_, value: unknown) =>
    typeof value === "string" ? value.replace(LONE_SURROGATE, "\ufffd") : value,
  );
}

/**
 * A message as it is encrypted, and `aad`, what is sent beside it for the server to see: a commitment
 * to what is said (HMAC-SHA256 under a random salt, which only the talk's devices have). It tells the
 * server nothing, and a report that hands over `opening` can be checked against it.
 */
export function encodePayload(payload: Payload): {
  bytes: Uint8Array;
  aad: Uint8Array;
  opening: Opening;
} {
  const said = saidOf(payload);
  if (bytesIn(said) > MAX_SAID) throw new Error("the message is too long");
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const opening: Opening = { said, salt: base64Encode(salt) };
  const keys: string[] = [];
  withParts(payload, ({ key }) => keys.push(key));
  return {
    bytes: encoder.encode(JSON.stringify({ v: 2, ...opening, keys })),
    aad: commitment(said, salt),
    opening,
  };
}

const str = (value: unknown, max = MAX_FIELD): value is string =>
  typeof value === "string" && value.length <= max;
const int = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value);
const optionalId = (value: unknown) => value === undefined || str(value, 64);

function stampOf(value: unknown): StampPayload | undefined {
  if (!value || typeof value !== "object") return undefined;
  const s = value as Record<string, unknown>;
  if (
    !str(s.id, 64) ||
    !str(s.packId, 64) ||
    !str(s.name, 200) ||
    !str(s.imageUrl) ||
    !str(s.animationUrl) ||
    !int(s.format) ||
    !int(s.width) ||
    !int(s.height)
  )
    return undefined;
  return {
    id: s.id,
    packId: s.packId,
    name: s.name,
    imageUrl: s.imageUrl,
    animationUrl: s.animationUrl,
    format: s.format,
    width: s.width,
    height: s.height,
  };
}

/** Base64 of exactly `bytes` bytes. */
const base64 = (bytes: number) =>
  v.pipe(
    v.string(),
    v.length(Math.ceil(bytes / 3) * 4),
    v.regex(/^[A-Za-z0-9+/]+={0,2}$/),
    v.check(
      (text) => (text.length / 4) * 3 - (text.length - text.replace(/=+$/, "").length) === bytes,
    ),
  );
const whole = (max: number) => v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(max));

/**
 * What this client can open: anything else the draft allows (another cipher or hash, additional
 * data, a field that is not here) is refused as a whole, never read by half.
 */
const pieced = { contentEncoding: v.literal("aes128gcm") };
const anyPart = {
  contentType: v.pipe(v.string(), v.regex(/^[\w.+-]{1,100}\/[\w.+-]{1,100}$/)),
  url: v.pipe(v.string(), v.uuid()),
  expires: v.literal(0),
  size: whole(Number.MAX_SAFE_INTEGER),
  hashAlg: v.literal(1),
  contentHash: base64(32),
  description: v.literal(""),
  filename: v.pipe(v.string(), v.maxLength(255)),
};
/**
 * The most of a file that is opened in memory, and of a preview, which is fetched without being asked
 * for: what a file could have when every one was encrypted as a whole. A larger one would end the app
 * of whoever it is sent to each time they open the talk.
 */
const MAX_WHOLE = 32 * 1024 * 1024;
const key = base64(16);
const Whole = v.strictObject({
  ...anyPart,
  key,
  size: whole(MAX_WHOLE),
  encAlg: v.literal(1),
  nonce: base64(12),
  aad: v.literal(""),
});
const Part = v.union([v.strictObject({ ...anyPart, ...pieced, key }), Whole]);
const Preview = v.union([
  v.strictObject({ ...anyPart, ...pieced, key, size: whole(MAX_WHOLE) }),
  Whole,
]);
const keyHash = base64(32);
const { key: _, ...unkeyed } = Whole.entries;
const SaidWhole = v.strictObject({ ...unkeyed, keyHash });
const Said = v.union([v.strictObject({ ...anyPart, ...pieced, keyHash }), SaidWhole]);
const SaidPreview = v.union([
  v.strictObject({ ...anyPart, ...pieced, keyHash, size: whole(MAX_WHOLE) }),
  SaidWhole,
]);
const Edge = v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(65_535));
const media = <File extends v.GenericSchema, Small extends v.GenericSchema>(
  file: File,
  preview: Small,
) =>
  v.strictObject({
    t: v.literal("media"),
    text: v.pipe(v.string(), v.maxLength(MAX_TEXT)),
    reply: v.exactOptional(v.pipe(v.string(), v.maxLength(64))),
    items: v.pipe(
      v.array(
        v.strictObject({
          kind: v.picklist(["image", "video", "audio", "file"]),
          file,
          preview: v.exactOptional(preview),
          width: v.exactOptional(Edge),
          height: v.exactOptional(Edge),
          duration: v.exactOptional(v.pipe(v.number(), v.finite(), v.minValue(0))),
          waveform: v.exactOptional(v.pipe(v.string(), v.maxLength(1024), v.base64())),
        }),
      ),
      v.minLength(1),
      v.maxLength(20),
    ),
  });
const Media = media(Part, Preview);
const SaidMedia = media(Said, SaidPreview);
const Sealed = v.strictObject({
  v: v.literal(2),
  said: v.string(),
  salt: base64(SALT_BYTES),
  keys: v.pipe(v.array(key), v.maxLength(40)),
});

function read<Part>(value: unknown, mediaOf: (value: unknown) => Payload<Part> | undefined) {
  if (!value || typeof value !== "object") return undefined;
  const p = value as Record<string, unknown>;
  switch (p.t) {
    case "text":
      if (!str(p.text, MAX_TEXT) || !optionalId(p.reply)) return undefined;
      return { t: "text", text: p.text, ...(p.reply ? { reply: p.reply as string } : {}) } as const;
    case "stamp": {
      const stamp = stampOf(p.stamp);
      if (!stamp || !optionalId(p.reply)) return undefined;
      return { t: "stamp", stamp, ...(p.reply ? { reply: p.reply as string } : {}) } as const;
    }
    case "media":
      return mediaOf(value);
    case "edit":
      if (!str(p.target, 64) || !str(p.text, MAX_TEXT)) return undefined;
      return { t: "edit", target: p.target, text: p.text } as const;
    case "react":
      if (!str(p.target, 64) || !str(p.emoji, 64) || typeof p.add !== "boolean") return undefined;
      return { t: "react", target: p.target, emoji: p.emoji, add: p.add } as const;
    default:
      return undefined;
  }
}

/**
 * Reads `said`; `undefined` when it is not one this client understands. It has to be written the one
 * way `saidOf` writes it (no name twice, no half characters): the server reads it too when it is
 * reported, and must not find another message in it than the talk's devices do.
 */
export function decodeSaid(said: string): Payload<SaidPart> | undefined {
  try {
    if (bytesIn(said) > MAX_SAID) return undefined;
    const value: unknown = JSON.parse(said);
    const again = JSON.stringify(value, (_, inner: unknown) =>
      typeof inner === "string" ? inner.replace(LONE_SURROGATE, "\ufffd") : inner,
    );
    if (again !== said) return undefined;
    return read<SaidPart>(value, (found) => {
      const media = v.safeParse(SaidMedia, found);
      return media.success ? media.output : undefined;
    });
  } catch {
    return undefined;
  }
}

/** A message of version 2: what it says is what it commits to, and its keys are the ones it names. */
function decodeSealed(
  value: unknown,
  aad: Uint8Array,
): { payload: Payload; opening: Opening } | undefined {
  const sealed = v.safeParse(Sealed, value);
  if (!sealed.success) return undefined;
  const { said, salt, keys } = sealed.output;
  if (!equalBytes(aad, commitment(said, base64Decode(salt)))) return undefined;
  const read = decodeSaid(said);
  if (!read) return undefined;
  let taken = 0;
  let fits = true;
  const uploads = new Set<string>();
  const payload = withParts(read, ({ keyHash, ...part }): ExternalPart => {
    const key = keys[taken++] ?? "";
    // No file is sent encrypted as a whole any more, and the server opens none for a report.
    fits &&=
      "contentEncoding" in part &&
      key !== "" &&
      hashOfKey(key) === keyHash &&
      !uploads.has(part.url);
    uploads.add(part.url);
    return { ...part, key };
  });
  return fits && taken === keys.length ? { payload, opening: { said, salt } } : undefined;
}

/**
 * Reads a decrypted message and `aad`, the authenticated data it came with; `undefined` when it is not
 * one this client understands, or not what its sender committed to: it could not be reported. A
 * message of version 1 is from before there were commitments, and has no opening.
 */
export function decodePayload(
  bytes: Uint8Array,
  aad: Uint8Array,
): { payload: Payload; opening?: Opening } | undefined {
  let value: unknown;
  try {
    value = JSON.parse(decoder.decode(bytes));
  } catch {
    return undefined;
  }
  if (!value || typeof value !== "object") return undefined;
  const { v: version, ...rest } = value as Record<string, unknown>;
  if (version === 2) return decodeSealed(value, aad);
  if (version !== 1 || aad.length > 0) return undefined;
  const payload = read<ExternalPart>(rest, (found) => {
    const media = v.safeParse(Media, found);
    return media.success ? media.output : undefined;
  });
  return payload && { payload };
}
