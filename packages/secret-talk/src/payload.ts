/**
 * What a secret talk's messages carry inside their encryption. The server only
 * sees the ciphertext; the kinds below are what the two people's clients make
 * of it. Edits and reactions travel as messages of their own (sent as
 * "control" messages: they notify no one and never count as unread) that point
 * at the message they change.
 */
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
export interface MediaItem {
  kind: MediaKind;
  file: ExternalPart;
  /** A small picture of a photo or a video. */
  preview?: ExternalPart;
  /** As it is shown, turned the right way up. */
  width?: number;
  height?: number;
  /** Seconds. */
  duration?: number;
  /** The peaks of a voice message (0-255), base64. */
  waveform?: string;
}

export type Payload =
  | { t: "text"; text: string; reply?: string }
  | { t: "media"; text: string; items: MediaItem[]; reply?: string }
  | { t: "stamp"; stamp: StampPayload; reply?: string }
  | { t: "edit"; target: string; text: string }
  | { t: "react"; target: string; emoji: string; add: boolean };

/** A sanity bound on received text; the composer keeps to `Capabilities.max_text_length`. */
const MAX_TEXT = 20_000;
const MAX_FIELD = 2048;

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

export function encodePayload(payload: Payload): Uint8Array {
  return encoder.encode(JSON.stringify({ v: 1, ...payload }));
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
  key: base64(16),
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
const Whole = v.strictObject({
  ...anyPart,
  size: whole(MAX_WHOLE),
  encAlg: v.literal(1),
  nonce: base64(12),
  aad: v.literal(""),
});
const Part = v.union([v.strictObject({ ...anyPart, ...pieced }), Whole]);
const Preview = v.union([v.strictObject({ ...anyPart, ...pieced, size: whole(MAX_WHOLE) }), Whole]);
const Edge = v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(65_535));
const Media = v.strictObject({
  v: v.literal(1),
  t: v.literal("media"),
  text: v.pipe(v.string(), v.maxLength(MAX_TEXT)),
  reply: v.exactOptional(v.pipe(v.string(), v.maxLength(64))),
  items: v.pipe(
    v.array(
      v.strictObject({
        kind: v.picklist(["image", "video", "audio", "file"]),
        file: Part,
        preview: v.exactOptional(Preview),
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

/** Reads a decrypted payload; `undefined` when it is not one this client understands. */
export function decodePayload(bytes: Uint8Array): Payload | undefined {
  let value: unknown;
  try {
    value = JSON.parse(decoder.decode(bytes));
  } catch {
    return undefined;
  }
  if (!value || typeof value !== "object") return undefined;
  const p = value as Record<string, unknown>;
  if (p.v !== 1) return undefined;
  switch (p.t) {
    case "text":
      if (!str(p.text, MAX_TEXT) || !optionalId(p.reply)) return undefined;
      return { t: "text", text: p.text, ...(p.reply ? { reply: p.reply as string } : {}) };
    case "stamp": {
      const stamp = stampOf(p.stamp);
      if (!stamp || !optionalId(p.reply)) return undefined;
      return { t: "stamp", stamp, ...(p.reply ? { reply: p.reply as string } : {}) };
    }
    case "media": {
      const read = v.safeParse(Media, value);
      if (!read.success) return undefined;
      const { v: _version, ...payload } = read.output;
      return payload;
    }
    case "edit":
      if (!str(p.target, 64) || !str(p.text, MAX_TEXT)) return undefined;
      return { t: "edit", target: p.target, text: p.text };
    case "react":
      if (!str(p.target, 64) || !str(p.emoji, 64) || typeof p.add !== "boolean") return undefined;
      return { t: "react", target: p.target, emoji: p.emoji, add: p.add };
    default:
      return undefined;
  }
}
