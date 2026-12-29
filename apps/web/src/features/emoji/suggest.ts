import { type EmojiChoice, SUGGESTED, searchEmoji, suggestsEmoji } from "@tokuly/core/emoji";
import { useCatalog } from "./catalog";
import { useUnicodeTable } from "./use";

/**
 * Emoji whose name or alias matches what is being typed after a colon, for
 * autocomplete in composers. `prefix` is the text after the colon (see
 * `shortcodePrefixAt(text, caret)`; `suggestsEmoji`). Each suggestion's `emoji` is what to insert: `:name:` for a custom
 * emoji, the character for a Unicode one.
 *
 *   const at = shortcodePrefixAt(text, caret);
 *   const suggestions = useEmojiSuggest(at?.prefix ?? "");
 *   // on pick: text.slice(0, at.start) + suggestion.emoji + " " + text.slice(caret)
 */
export function useEmojiSuggest(prefix: string, limit = SUGGESTED): EmojiChoice[] {
  const active = suggestsEmoji(prefix);
  const catalog = useCatalog();
  const unicode = useUnicodeTable(active);
  return active ? searchEmoji(prefix.trim(), catalog.emojis, unicode?.all ?? [], limit) : [];
}
