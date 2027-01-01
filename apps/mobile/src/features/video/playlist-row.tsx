import { video } from "@tokuly/api";
import { audienceOf, PLAYLIST_FOR } from "@tokuly/core/audience";
import { playlistTitle } from "@tokuly/core/video";
import { Image } from "expo-image";
import { ListVideo } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useNameOf } from "#/components/identity";
import { Row } from "#/components/row";
import { pictureUrl } from "#/lib/picture";

const { PlaylistKind } = video;

/** A playlist in a list: its first picture, its name and how many videos it holds. */
export function PlaylistRow({
  playlist,
  showAudience,
}: {
  playlist: video.Playlist;
  /** Say who can see it: in the owner's own library. */
  showAudience?: boolean;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation(["video", "audience"]);
  const uri = pictureUrl(playlist.thumbnail, 160);
  const name = playlistTitle(playlist, t);
  return (
    <Row
      testID={`playlist-${playlist.shortId || playlist.id}`}
      leading={
        <View className="aspect-video w-32 overflow-hidden rounded-xl bg-surface-3">
          {uri ? <Image source={uri} style={{ flex: 1 }} contentFit="cover" /> : null}
          <View className="absolute inset-y-0 right-0 w-12 items-center justify-center bg-black/60">
            <ListVideo color="white" size={18} />
            <Text className="text-xs font-black text-white">{playlist.itemCount}</Text>
          </View>
        </View>
      }
      title={name}
      twoLines
      note={[
        nameOf({ channel: playlist.channel }) ||
          t("app.playlistLabel", { count: playlist.itemCount }),
        showAudience &&
          playlist.kind === PlaylistKind.CUSTOM &&
          t(`audience:who.${audienceOf(PLAYLIST_FOR, playlist.visibility)}.label`),
      ]
        .filter(Boolean)
        .join(" · ")}
      accessibilityLabel={name}
      link={{ pathname: "/playlist/[id]", params: { id: playlist.shortId || playlist.id } }}
    />
  );
}
