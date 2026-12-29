import type { engagement } from "@tokuly/api";
import { commentParts } from "@tokuly/core/comments";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, Text, View } from "react-native";
import { useEmojiText } from "#/features/emoji/emoji-text";

/** The size of an emoji of the catalogue in the text. */
const EMOJI_PX = 20;

/**
 * A comment's words, as on the web: the people it mentions, web addresses and, on a video, clock
 * times can be pressed; a long one is folded behind 「続きを読む」.
 */
export function CommentText({
  comment,
  onSeek,
  onLeave,
}: {
  comment: engagement.Comment;
  /** Takes the video the comment is on to a moment; unset where there is none. */
  onSeek?(seconds: number): void;
  /** Runs before a profile opens. */
  onLeave?(): void;
}) {
  const { t } = useTranslation("comments");
  const emojiText = useEmojiText();
  const [open, setOpen] = useState(false);
  const { parts, long } = commentParts(comment, Boolean(onSeek));
  return (
    <View className="items-start">
      <Text numberOfLines={long && !open ? 6 : undefined} className="text-base leading-6 text-ink">
        {parts.map((part, index) => {
          if (part.kind === "text")
            return <Text key={index}>{emojiText(part.text, EMOJI_PX)}</Text>;
          const press =
            part.kind === "mention"
              ? () => {
                  onLeave?.();
                  router.push(`/u/${part.handle}`);
                }
              : part.kind === "link"
                ? () => void Linking.openURL(part.url)
                : () => onSeek?.(part.seconds);
          return (
            <Text
              key={index}
              accessibilityRole={part.kind === "time" ? "button" : "link"}
              className="font-bold text-brand"
              onPress={press}
            >
              {part.text}
            </Text>
          );
        })}
      </Text>
      {long && (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          hitSlop={8}
          onPress={() => setOpen(!open)}
          className="py-1"
        >
          <Text className="text-sm font-black text-ink-soft">
            {open ? t("item.showLess") : t("item.showMore")}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
