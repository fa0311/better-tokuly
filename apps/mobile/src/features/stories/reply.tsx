import { STORY_REPLY_MAX } from "@tokuly/core/stories";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { MessageComposer, useComposerField } from "#/components/message";

/**
 * Answering the story on screen, over its picture, as on the web: words and emoji, one line. The viewer
 * keeps the words with the story they are for, and gives them back when they did not go.
 */
export function StoryReply({
  name,
  words,
  onWords,
  onWriting,
  onSend,
}: {
  name: string;
  words: string;
  onWords(words: string): void;
  onWriting(writing: boolean): void;
  onSend(): void;
}) {
  const { t } = useTranslation("stories");
  const field = useComposerField({ initial: words, kept: true, onChange: onWords });
  useEffect(() => {
    if (field.text !== words) field.put(words);
  }, [words]);
  return (
    <View testID="story-reply" className="flex-1">
      <MessageComposer
        look="over"
        singleLine
        field={field}
        label={t("viewer.replyPlaceholder", { name })}
        sendLabel={t("viewer.replySend")}
        max={STORY_REPLY_MAX}
        inputMax={STORY_REPLY_MAX}
        canSend={words.trim() !== ""}
        onWriting={onWriting}
        onSend={onSend}
      />
    </View>
  );
}
