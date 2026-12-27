/**
 * What a secret group is called: a `GroupContext` extension of its MLS group (RFC 9420, section
 * 13.1), so whoever is in the group has it and who joins gets it with the group. Our commits are
 * private messages and a welcome's group info is encrypted, so the server never has it in the clear;
 * what it is told is a digest (`CommitRequest.name_digest`).
 */
import { GROUP_NAME_MAX, groupNameRule } from "@tokuly/core/chat/rules";
import * as v from "valibot";
import type { SecretStore } from "./store";

/** The extension's type, of those for private use (RFC 9420, section 17.3). */
export const NAME_EXTENSION = 0xf7a1;

/**
 * Random bytes before the name. With them its digest says nothing: without them somebody with a list
 * of names could try each.
 */
const SALT = 32;
const LENGTH = 2;
/** The room for a name: the longest one, in the longest characters of UTF-8. */
const ROOM = GROUP_NAME_MAX * 4;
/** Every name takes the same number of bytes, so the size of a commit tells nothing of its length. */
export const NAME_BYTES = SALT + LENGTH + ROOM;

/** `name` as the extension holds it: the random bytes, its length in bytes, the name, zeros. */
export function encodeName(name: string): Uint8Array {
  const text = new TextEncoder().encode(v.parse(groupNameRule, name));
  const data = new Uint8Array(NAME_BYTES);
  crypto.getRandomValues(data.subarray(0, SALT));
  new DataView(data.buffer).setUint16(SALT, text.length);
  data.set(text, SALT + LENGTH);
  return data;
}

/** The name an extension holds; `undefined` when it is not one an app would have given. */
export function decodeName(data: Uint8Array): string | undefined {
  if (data.length !== NAME_BYTES) return undefined;
  const length = new DataView(data.buffer, data.byteOffset).getUint16(SALT);
  const end = SALT + LENGTH + length;
  if (length > ROOM || data.subarray(end).some((byte) => byte !== 0)) return undefined;
  try {
    const name = new TextDecoder("utf-8", { fatal: true }).decode(
      data.subarray(SALT + LENGTH, end),
    );
    return v.is(groupNameRule, name) ? name : undefined;
  } catch {
    return undefined;
  }
}

/** The name this device last had for a group: it stays when the group starts over without it. */
export interface KeptName {
  data: Uint8Array;
}

const PREFIX = "name/";
export const nameKey = (conversationId: string) => `${PREFIX}${conversationId}`;

/** What the groups of a store are called, by conversation. Needs none of the cryptography. */
export async function namesIn(store: SecretStore): Promise<Record<string, string>> {
  const names: Record<string, string> = {};
  for (const [key, { data }] of await store.list<KeptName>(PREFIX)) {
    const name = decodeName(data);
    if (name !== undefined) names[key.slice(PREFIX.length)] = name;
  }
  return names;
}
