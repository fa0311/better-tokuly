import type { common, community, media } from "@tokuly/api";
import { splitMentions } from "@tokuly/core/community";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Text, View } from "react-native";
import { TextLinkCard } from "#/features/engagement/link-card";
import { PostedMiniAppCard, TextMiniAppCard } from "#/features/miniapps/card";
import { pictureUrl } from "#/lib/picture";

/**
 * A post's text, the members it mentions in the brand colour (they open their profiles), and the card
 * of its link under it: in a thread, a reply and the moderators' queue alike.
 */
export function PostBody({
  text,
  mentions,
  preview,
  card,
  threadId,
  onLongPress,
}: {
  text: string;
  mentions: community.Mention[];
  /** The card of its first link to another site. */
  preview: media.LinkPreview | undefined;
  /** The mini app's card it is instead of words. */
  card: common.MiniAppCard | undefined;
  /** The thread it is read in: a mini app opened from it can share a card there. The moderators' queue is none. */
  threadId?: string;
  /** The menu of the post, from its card too. */
  onLongPress?(): void;
}) {
  const place = threadId ? ({ kind: "thread", id: threadId } as const) : undefined;
  if (card) return <PostedMiniAppCard card={card} place={place} onLongPress={onLongPress} />;
  if (text === "") return null;
  return (
    <>
      <Text selectable className="text-base leading-6 text-ink">
        {splitMentions(text, mentions).map((part, index) =>
          part.handle ? (
            <Text
              key={index}
              className="font-bold text-brand"
              onPress={() => router.push(`/u/${part.handle}`)}
            >
              {part.text}
            </Text>
          ) : (
            <Text key={index}>{part.text}</Text>
          ),
        )}
      </Text>
      <TextMiniAppCard
        text={text}
        place={place}
        onLongPress={onLongPress}
        otherwise={<TextLinkCard text={text} preview={preview} onLongPress={onLongPress} />}
      />
    </>
  );
}

/** The pictures of a post, each as wide as the post. */
export function PostImages({ images }: { images: common.Image[] }) {
  if (images.length === 0) return null;
  return (
    <View className="gap-2">
      {images.map((image) => {
        const url = pictureUrl(image, 360);
        return url ? (
          <Image
            key={image.assetId || url}
            source={url}
            contentFit="cover"
            style={{
              width: "100%",
              aspectRatio: image.width && image.height ? image.width / image.height : 4 / 3,
              borderRadius: 16,
            }}
          />
        ) : null;
      })}
    </View>
  );
}
