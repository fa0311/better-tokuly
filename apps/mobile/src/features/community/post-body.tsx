import type { common, community } from "@tokuly/api";
import { imageUrl, splitMentions } from "@tokuly/core/community";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Text, View } from "react-native";
import { mediaUrl } from "#/lib/config";

/** A post's text, the members it mentions in the brand colour (they open their profiles). */
export function PostBody({ text, mentions }: { text: string; mentions: community.Mention[] }) {
  if (text === "") return null;
  return (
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
  );
}

/** The pictures of a post, each as wide as the post. */
export function PostImages({ images }: { images: common.Image[] }) {
  if (images.length === 0) return null;
  return (
    <View className="gap-2">
      {images.map((image) => {
        const url = mediaUrl(imageUrl(image, 360));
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
