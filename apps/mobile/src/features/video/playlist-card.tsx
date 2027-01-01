import type { video } from "@tokuly/api";
import { playlistTitle } from "@tokuly/core/video";
import { Image } from "expo-image";
import { router } from "expo-router";
import { ListVideo } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { pictureUrl } from "#/lib/picture";

const WIDTH = 224;

/** A playlist on a shelf: its first picture on a pile, how many videos it holds, and its name. */
export function PlaylistCard({ playlist }: { playlist: video.Playlist }) {
  const { t } = useTranslation("video");
  const picture = pictureUrl(playlist.thumbnail, WIDTH);
  const id = playlist.shortId || playlist.id;
  const name = playlistTitle(playlist, t);
  return (
    <Pressable
      testID={`playlist-card-${id}`}
      accessibilityRole="link"
      accessibilityLabel={`${name} ${t("playlist.items", { count: playlist.itemCount })}`}
      onPress={() => router.push({ pathname: "/playlist/[id]", params: { id } })}
      style={{ width: WIDTH }}
      className="active:opacity-70"
    >
      <View className="mx-4 h-1 rounded-t-xl bg-surface-3" />
      <View className="mx-2 h-1 rounded-t-xl bg-line" />
      <View className="aspect-video overflow-hidden rounded-2xl bg-surface-3">
        {picture ? <Image source={picture} style={{ flex: 1 }} contentFit="cover" /> : null}
        <View className="absolute right-1.5 bottom-1.5 h-6 flex-row items-center gap-1 rounded-md bg-black/80 px-1.5">
          <ListVideo color="white" size={14} />
          <Text className="text-xs font-black text-white">
            {t("playlist.items", { count: playlist.itemCount })}
          </Text>
        </View>
      </View>
      <Text numberOfLines={1} className="mt-2 font-black text-ink">
        {name}
      </Text>
    </Pressable>
  );
}
