/**
 * What a secret talk's messages carry inside their encryption. The server only
 * sees the ciphertext; the kinds below are what the two people's clients make
 * of it. Edits and reactions travel as messages of their own (sent as
 * "control" messages: they notify no one and never count as unread) that point
 * at the message they change.
 */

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

export type Payload =
  | { t: "text"; text: string; reply?: string }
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
