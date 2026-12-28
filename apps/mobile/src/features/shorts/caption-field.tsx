import { completeToken, MAX_CAPTION, tokenAtCaret } from "@tokuly/core/shorts";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { UserFace, useHandleOf } from "#/components/identity";
import { TextField } from "#/components/text-field";
import { EmojiSuggestBar } from "#/features/emoji/suggest-bar";
import { useMentionSearch } from "#/features/notes/data";
import { useHashtagSuggestions } from "./data";

const CHIP =
  "h-11 flex-row items-center gap-1.5 rounded-full border-2 border-line bg-surface px-3 active:bg-surface-2";

/**
 * The caption of a short: text with `#hashtags` and `@mentions`, both suggested while they are
 * typed (the hashtags people use most, the people the name matches), and `:emoji:` completion.
 */
export function CaptionField({
  value,
  onChange,
}: {
  value: string;
  onChange(value: string): void;
}) {
  const handleOf = useHandleOf();
  const { t } = useTranslation("shorts");
  const [caret, setCaret] = useState(0);
  const token = tokenAtCaret(value, caret);
  const mention = token?.kind === "mention" ? token.query : "";
  // Unread is quiet: they are offers while typing; the caption is written without them.
  const hashtags = useHashtagSuggestions(token?.kind === "hashtag" ? token.query : "");
  // Unread is quiet: as the tags.
  const people = useMentionSearch(mention, mention.length > 0);
  const tags = token?.kind === "hashtag" ? (hashtags.data ?? []) : [];
  const users = mention ? (people.data ?? []) : [];

  const put = (next: { text: string; caret: number }) => {
    onChange(next.text.slice(0, MAX_CAPTION));
    setCaret(next.caret);
  };
  const complete = (replacement: string) => {
    if (token) put(completeToken(value, token.start, caret, replacement));
  };

  return (
    <View className="gap-2">
      <TextField
        testID="short-caption-input"
        label={t("form.caption")}
        value={value}
        maxLength={MAX_CAPTION}
        multiline
        onChangeText={onChange}
        onSelectionChange={(event) => setCaret(event.nativeEvent.selection.end)}
        placeholder={t("form.captionPlaceholder")}
        hint={t("form.captionHint", { count: value.length, max: MAX_CAPTION })}
      />
      {(tags.length > 0 || users.length > 0) && (
        <ScrollView
          horizontal
          keyboardShouldPersistTaps="always"
          showsHorizontalScrollIndicator={false}
          accessibilityLabel={t("form.suggestions")}
          testID="caption-suggestions"
          className="grow-0"
          contentContainerClassName="gap-1.5"
        >
          {tags.map((hashtag) => (
            <Pressable
              key={hashtag.tag}
              testID={`caption-tag-${hashtag.tag}`}
              accessibilityRole="button"
              onPress={() => complete(`#${hashtag.tag}`)}
              className={CHIP}
            >
              <Text className="text-sm font-bold text-ink">#{hashtag.tag}</Text>
            </Pressable>
          ))}
          {users.map((user) => (
            <Pressable
              key={user.id}
              testID={`caption-mention-${user.handle}`}
              accessibilityRole="button"
              onPress={() => complete(handleOf({ user }))}
              className={CHIP}
            >
              <UserFace user={user} size="xs" link={false} />
              <Text className="text-sm font-bold text-ink">{handleOf({ user })}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
      <EmojiSuggestBar text={value} caret={Math.min(caret, value.length)} onComplete={put} />
    </View>
  );
}
