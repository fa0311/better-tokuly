import {
  completeShortcode,
  type EmojiChoice,
  searchEmoji,
  shortcodePrefixAt,
} from "@tokuly/core/emoji";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text } from "react-native";
import { useCatalog } from "./catalog";
import { NS, recordEmojiUse } from "./data";
import { EmojiImage } from "./emoji-image";
import { useUnicodeTable } from "./unicode";

const SHOWN = 8;

/** Emoji matching what is typed after a colon; one Latin letter suggests nothing yet (a kana is a word already). */
function useEmojiSuggest(prefix: string): EmojiChoice[] {
  const wanted = prefix.trim();
  const active = Array.from(wanted).length >= 2 || /[\u0080-￿]/.test(wanted);
  const catalog = useCatalog();
  const unicode = useUnicodeTable(active);
  if (!active) return [];
  return searchEmoji(wanted, catalog.emojis, unicode?.all ?? [], SHOWN);
}

/**
 * `:` autocomplete for a composer, as the web's `EmojiSuggestBar`: while a `:name` is being typed
 * at the caret, a row of matching emoji (custom and Unicode) to tap. Nothing otherwise, so it can
 * sit right by the text field. `onComplete` puts the text and the caret into the field.
 */
export function EmojiSuggestBar({
  text,
  caret,
  onComplete,
}: {
  text: string;
  caret: number;
  onComplete(next: { text: string; caret: number }): void;
}) {
  const { t } = useTranslation(NS);
  const typing = shortcodePrefixAt(text, caret);
  const suggestions = useEmojiSuggest(typing?.prefix ?? "");
  if (!typing || suggestions.length === 0) return null;
  return (
    <ScrollView
      horizontal
      keyboardShouldPersistTaps="always"
      showsHorizontalScrollIndicator={false}
      accessibilityLabel={t("detail.suggestions")}
      testID="emoji-suggestions"
      className="grow-0"
      contentContainerClassName="gap-1.5"
    >
      {suggestions.map((suggestion) => (
        <Pressable
          key={suggestion.emoji}
          testID={`emoji-suggestion-${suggestion.kind === "custom" ? suggestion.custom.name : suggestion.emoji}`}
          accessibilityRole="button"
          onPress={() => {
            recordEmojiUse([suggestion.emoji]);
            onComplete(completeShortcode(text, typing.start, caret, suggestion.emoji));
          }}
          className="h-11 flex-row items-center gap-1.5 rounded-full border-2 border-line bg-surface px-3 active:bg-surface-2"
        >
          {suggestion.kind === "custom" ? (
            <EmojiImage entry={suggestion.custom} size={20} />
          ) : (
            <Text className="text-lg">{suggestion.emoji}</Text>
          )}
          <Text className="text-sm font-bold text-ink">
            {suggestion.kind === "custom" ? suggestion.emoji : suggestion.name}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
