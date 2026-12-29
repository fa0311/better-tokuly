import { STORY_REPLY_MAX } from "@tokuly/core/stories";
import { useEffect } from "react";
import { MessageComposer, useComposerField } from "#/components/message";
import { useTranslation } from "#/lib/use-translation";

/**
 * Answering the story on screen, over its picture: words and emoji, one line. The viewer keeps the words
 * with the story they are for, and gives them back when they did not go.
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
    <MessageComposer
      testId="story-reply"
      look="over"
      singleLine
      field={field}
      label={t("viewer.replyPlaceholder", { name })}
      sendLabel={t("viewer.replySend")}
      max={STORY_REPLY_MAX}
      inputMax={STORY_REPLY_MAX}
      canSend={words.trim() !== ""}
      onWriting={onWriting}
      onSend={() => {
        // Said: the story goes on.
        field.input.current?.blur();
        onSend();
      }}
    />
  );
}
