import type { emoji } from "@tokuly/api";
import * as v from "valibot";
import { cleanLine, cleanText, codePoints, textRule } from "../text-rules";
import { pictureRatio } from "./catalog";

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
  const words = aliasWords(typed).map((word) => word.slice(0, ALIAS_MAX));
  return [...new Set([...aliases, ...words])].slice(0, max);
}

// ───────────── The fields of the forms, with the server's reasons (emoji `validate.rs`) ─────────────

export const emojiNameRule = v.pipe(v.string(), v.check(isEmojiName, "NAME_INVALID"));

/** The picture of an emoji: one there is already, or an upload that has arrived. */
export interface EmojiPicture {
  /** The upload it comes from; unset while it is the emoji's current picture. */
  assetId?: string;
  /** What to show: a local file's address, or the emoji's current picture. */
  url?: string;
  /** Its width over its height, where it was measured: its room in a line before it is drawn. */
  ratio?: number;
}
/** What the form of an emoji edits. */
export interface EmojiDraft {
  name: string;
  picture: EmojiPicture;
  category: string;
  aliases: string[];
  license: string;
  sensitive: boolean;
  adultsOnly: boolean;
  /** Kept from other servers; the staff's to say. */
  localOnly: boolean;
}

export const EMPTY_DRAFT: EmojiDraft = {
  name: "",
  picture: {},
  category: "",
  aliases: [],
  license: "",
  sensitive: false,
  adultsOnly: false,
  localOnly: false,
};

/** What a form starts from that changes an emoji. */
export const draftOf = (changed: emoji.CustomEmoji, license: string): EmojiDraft => ({
  name: changed.name,
  picture: { url: changed.image?.url, ratio: pictureRatio(changed.image) },
  category: changed.category,
  aliases: [...changed.aliases],
  license,
  sensitive: changed.sensitive,
  adultsOnly: changed.adultsOnly,
  localOnly: changed.localOnly,
});

export const emojiPictureRule = v.pipe(
  v.custom<EmojiPicture>(() => true),
  v.check((picture) => Boolean(picture.url), "ASSET_NOT_IMAGE"),
);

export const emojiLicenseRule = textRule({
  max: EMOJI_LICENSE_MAX,
  reason: "LICENSE_TOO_LONG",
  stored: cleanText,
});

/** Which field a refusal of an emoji belongs under. */
export const EMOJI_FIELD_OF_REASON = {
  NAME_INVALID: "name",
  NAME_TAKEN: "name",
  NAME_RESERVED: "name",
  LICENSE_TOO_LONG: "license",
  ASSET_NOT_FOUND: "picture",
  ASSET_WRONG_PURPOSE: "picture",
  ASSET_NOT_READY: "picture",
  ASSET_FAILED: "picture",
  ASSET_NOT_IMAGE: "picture",
  IMAGE_TOO_LARGE: "picture",
  IMAGE_TOO_SMALL: "picture",
} as const;

export const EMOJI_CATEGORY_MAX = 32;
/** A category's name: one line that does not start or end with `/`. */
export const emojiCategoryRule = (required = true) =>
  textRule({
    max: EMOJI_CATEGORY_MAX,
    reason: "CATEGORY_NAME_INVALID",
    required,
    stored: (text) => cleanLine(text.normalize("NFKC")),
    pattern: /^(?:[^/](?:.*[^/])?)?$/su,
  });

/** What the author of an emoji is told when it is declined or taken out. */
export const EMOJI_REASON_MAX = 500;
export const emojiReasonRule = textRule({
  max: EMOJI_REASON_MAX,
  reason: "REASON_INVALID",
  required: true,
  stored: cleanText,
});

/** The search words in a text: separated by spaces or commas, also the Japanese ones. */
export const aliasWords = (typed: string) =>
  typed
    .split(/[\s,、，]+/)
    .map((word) => word.trim().toLowerCase())
    .filter(Boolean);

/** Search words typed into one field: at least one, none too long. */
export const emojiAliasesRule = v.pipe(
  v.string(),
  v.transform(aliasWords),
  v.check(
    (words) =>
      words.length > 0 &&
      words.length <= DEFAULT_MAX_ALIASES &&
      words.every((word) => codePoints(word) <= ALIAS_MAX && !word.includes(":")),
    "ALIASES_INVALID",
  ),
);
