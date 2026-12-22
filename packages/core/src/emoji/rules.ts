/** What someone may send in as a custom emoji: the server's rules, for forms that check while typing. */

/** The longest name, in characters. */
export const EMOJI_NAME_MAX = 32;
/** The longest licence note the server keeps. */
export const EMOJI_LICENSE_MAX = 1024;
/** The longest search word. */
const ALIAS_MAX = 32;

/** Limits that apply until the server has said its own (`SubmitterProfile`). */
export const DEFAULT_MAX_ALIASES = 16;
export const DEFAULT_MAX_IMAGE_BYTES = 1024 * 1024;

/** What the server accepts as an emoji picture: stills and animations. */
export const EMOJI_IMAGE_TYPES: readonly string[] = [
  "image/png",
  "image/webp",
  "image/jpeg",
  "image/gif",
  "image/apng",
];

/** Whether a name can be an emoji's: 2 to 32 lowercase letters, digits and `_`, not only `_`. */
export function isEmojiName(name: string): boolean {
  return /^[a-z0-9_]{2,32}$/.test(name) && /[a-z0-9]/.test(name);
}

/** A name as typed, made what it was meant to be: `Neko Love` becomes `neko_love`. */
export function emojiNameInput(typed: string): string {
  return typed.toLowerCase().replace(/[\s-]+/g, "_");
}

/** The search words in what was typed or pasted, added to the ones already there (each once, `max` at most). */
export function addAliases(aliases: readonly string[], typed: string, max: number): string[] {
  const words = typed
    .split(/[\s,、，]+/)
    .map((word) => word.trim().toLowerCase().slice(0, ALIAS_MAX))
    .filter(Boolean);
  return [...new Set([...aliases, ...words])].slice(0, max);
}
