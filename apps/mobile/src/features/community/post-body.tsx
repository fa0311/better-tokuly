import type { common, community, media } from "@tokuly/api";
import { splitMentions } from "@tokuly/core/community";
import type { MiniAppPlace } from "@tokuly/core/miniapps";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { BeingChecked } from "#/components/being-checked";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { TextLinkCard } from "#/features/engagement/link-card";
import { PictureToOpen, usePicturesLookedAt } from "#/features/media/looked-at";
import { PostedMiniAppCard, TextMiniAppCard } from "#/features/miniapps/card";
import { NS } from "./data";

/**
 * A post's text, the members it mentions in the brand colour (they open their profiles), and the card
 * of its link under it: in a thread, a reply and the moderators' queue alike.
 */
export function PostBody({
  text,
  mentions,
  preview,
  card,
  place,
  onLongPress,
}: {
  text: string;
  mentions: community.Mention[];
  /** The card of its first link to another site. */
  preview: media.LinkPreview | undefined;
  /** The mini app's card it is instead of words. */
  card: common.MiniAppCard | undefined;
  /** The thread it is read in (`threadPlace`), where a mini app opened from it shares a card. The moderators' queue is none. */
  place?: MiniAppPlace;
  /** The menu of the post, from its card too. */
  onLongPress?(): void;
}) {
  const withEmoji = useEmojiText();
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
            <Text key={index}>{withEmoji(part.text, 20)}</Text>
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

/** The pictures of a post: one as it is, more in two columns; a tap shows them full screen. */
export function PostImages({
  images,
  mine,
  onLongPress,
}: {
  images: common.Image[];
  /** The viewer's own: one that is being checked says so. */
  mine: boolean;
  /** The menu of the post: a press on a picture does not reach the row. */
  onLongPress?(): void;
}) {
  const { t } = useTranslation(NS);
  const { open, viewer } = usePicturesLookedAt(images, mine);
  if (images.length === 0) return null;
  const alone = images.length === 1;
  const picture = (image: common.Image, index: number) => (
    <PictureToOpen
      key={image.assetId || index}
      testID={`post-image-${index}`}
      image={image}
      mine={mine}
      size={alone ? 360 : 180}
      label={t("post.openImage", { index: index + 1 })}
      checked={<BeingChecked wide={alone} />}
      onPress={() => open(index)}
      onLongPress={onLongPress}
      className="flex-1"
      style={{
        aspectRatio: !alone ? 1 : image.width && image.height ? image.width / image.height : 4 / 3,
      }}
    />
  );
  const rows = Array.from({ length: Math.ceil(images.length / 2) }, (_, row) => row * 2);
  return (
    <View className="gap-1.5">
      {rows.map((first) => (
        <View key={first} className="flex-row gap-1.5">
          {images.slice(first, first + 2).map((image, column) => picture(image, first + column))}
          {!alone && first + 1 === images.length && <View className="flex-1" />}
        </View>
      ))}
      {viewer}
    </View>
  );
}
