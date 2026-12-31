import type { common } from "@tokuly/api";
import { Hash } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { UserFace } from "#/components/identity";
import { ScrollView } from "#/components/scroll-view";
import { EmojiSuggestBar } from "#/features/emoji/suggest-bar";
import type { ComposerField } from "./field";

/** One entry of the list that completes an `@`, a `#` or a `/`. */
export interface Suggestion {
  key: string;
  /** What goes into the text. */
  insert: string;
  label: string;
  detail?: string;
  /** Whose face stands beside it. */
  user?: common.UserSummary;
  /** What stands beside it instead: a mini app's icon. */
  icon?: ReactNode;
  /** Picked, it does this, and nothing goes into the text. */
  onPick?(): void;
}

/**
 * What completes the text being typed: `:` an emoji, `@`, `#` and `/` what the room found. The one list of
 * suggestions of every place where text is written; nothing while there is nothing to offer. Three rows
 * and the edge of the next show at once: over a keyboard, more would push the field itself out of view.
 */
export function Suggestions({
  field,
  suggestions = [],
}: {
  field: ComposerField;
  suggestions?: Suggestion[];
}) {
  const { t } = useTranslation("common");
  return (
    <>
      <EmojiSuggestBar text={field.text} caret={field.caret} onComplete={field.replace} />
      {suggestions.length > 0 && (
        <ScrollView
          testID="composer-suggestions"
          accessibilityLabel={t("composer.suggestions")}
          nestedScrollEnabled
          className="max-h-[172px] flex-grow-0 rounded-2xl border-2 border-line bg-surface"
          contentContainerClassName="p-1.5"
        >
          {suggestions.map((suggestion) => (
            // Drawn by hand: a suggestion of the field.
            <Pressable
              key={suggestion.key}
              testID={`suggestion-${suggestion.insert.slice(1)}`}
              accessibilityRole="button"
              accessibilityLabel={`${suggestion.label} ${suggestion.detail ?? ""}`.trim()}
              onPress={suggestion.onPick ?? (() => field.complete(suggestion.insert))}
              className="flex-row items-center gap-2.5 rounded-xl px-2.5 py-1.5 active:bg-surface-2"
            >
              {suggestion.icon ??
                (suggestion.user ? (
                  <UserFace user={suggestion.user} size="sm" link={false} />
                ) : (
                  <View className="size-8 items-center justify-center rounded-[10px] bg-sun">
                    {suggestion.insert.startsWith("#") ? (
                      <Hash size={16} color="#17122b" />
                    ) : (
                      <Text className="text-sm font-black text-[#17122b]">@</Text>
                    )}
                  </View>
                ))}
              <View className="min-w-0 flex-1">
                <Text numberOfLines={1} className="text-sm font-black text-ink">
                  {suggestion.label}
                </Text>
                {suggestion.detail && (
                  <Text numberOfLines={1} className="text-xs text-ink-soft">
                    {suggestion.detail}
                  </Text>
                )}
              </View>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </>
  );
}
