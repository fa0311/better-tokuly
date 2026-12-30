import { media, type notes } from "@tokuly/api";
import { Image } from "expo-image";
import { Play } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { BeingChecked, OwnPicture } from "#/components/being-checked";
import { MediaViewer } from "#/features/media/viewer";
import { useMe } from "#/features/session/store";
import { SERVER_URL } from "#/lib/config";
import { pictureUrl } from "#/lib/picture";
import { useOwnPicture } from "#/lib/withheld";

const absolute = (url: string) => (url.startsWith("/") ? `${SERVER_URL}${url}` : url);

/**
 * A note's photos (a grid of up to four on the card; the rest behind the
 * last tile) or its one video, as a poster that plays full screen. A
 * sensitive attachment stays covered until tapped.
 */
export function NoteMedia({ note }: { note: notes.Note }) {
  const { t } = useTranslation("notes");
  const [revealed, setRevealed] = useState(false);
  const [opened, setOpened] = useState<number>();
  const me = useMe();
  // Its poster is told about a picture or video of theirs that is being checked.
  const mine = note.author?.id !== undefined && note.author.id === me?.user?.id;
  const attachments = note.attachments.filter(
    (attachment) => attachment.status !== media.AssetStatus.FAILED,
  );
  if (attachments.length === 0) return null;
  const sensitive = !revealed && note.attachmentDetails.some((details) => details.sensitive);
  if (sensitive)
    return (
      <Pressable
        testID="note-media-sensitive"
        accessibilityRole="button"
        accessibilityLabel={t("media.revealSensitive")}
        onPress={() => setRevealed(true)}
        className="h-40 items-center justify-center rounded-2xl bg-surface-3"
      >
        <Text className="font-black text-ink-soft">🙈 {t("media.sensitive")}</Text>
      </Pressable>
    );

  const video = attachments.find((attachment) => attachment.kind === media.AssetKind.VIDEO);
  if (video) return <VideoTile attachment={video} mine={mine} />;

  const shown = attachments.slice(0, 4);
  const rows = shown.length === 1 ? [shown] : [shown.slice(0, 2), shown.slice(2)];
  const rest = attachments.length - shown.length;
  return (
    <View className="gap-1 overflow-hidden rounded-2xl">
      {rows.map(
        (row, line) =>
          row.length > 0 && (
            <View key={line} className="flex-row gap-1">
              {row.map((attachment, place) => {
                const index = line * 2 + place;
                const alt = note.attachmentDetails.find(
                  (d) => d.assetId === attachment.assetId,
                )?.altText;
                return (
                  <Pressable
                    key={attachment.assetId || index}
                    accessibilityRole="imagebutton"
                    accessibilityLabel={
                      alt || t("media.open", { index: index + 1, count: attachments.length })
                    }
                    onPress={() => setOpened(index)}
                    // The third of three has a row of its own, as high as the one above.
                    style={{
                      flex: 1,
                      aspectRatio: shown.length === 1 ? 4 / 3 : row.length === 1 ? 2 : 1,
                    }}
                  >
                    <OwnPicture
                      image={attachment.image}
                      mine={mine}
                      checked={<BeingChecked wide={shown.length === 1} />}
                      source={pictureUrl(attachment.image, 240) ?? absolute(attachment.url)}
                      contentFit="cover"
                      style={{
                        width: "100%",
                        height: "100%",
                        backgroundColor: attachment.image?.dominantColor || "#e4def5",
                      }}
                    />
                    {rest > 0 && index === shown.length - 1 && (
                      <View className="absolute inset-0 items-center justify-center bg-black/55">
                        <Text className="text-2xl font-black text-white">+{rest}</Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          ),
      )}
      <MediaViewer
        attachments={attachments}
        index={opened}
        mine={mine}
        said={() => ({ from: "note", mine })}
        onClose={() => setOpened(undefined)}
      />
    </View>
  );
}

function VideoTile({ attachment, mine }: { attachment: media.Attachment; mine: boolean }) {
  const [playing, setPlaying] = useState(false);
  const poster = pictureUrl(attachment.video?.poster, 320);
  const { withheld, onError } = useOwnPicture(attachment.video?.poster, mine);
  if (withheld)
    return (
      <View className="aspect-video overflow-hidden rounded-2xl">
        <BeingChecked wide />
      </View>
    );
  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={() => setPlaying(true)}
        className="aspect-video items-center justify-center overflow-hidden rounded-2xl bg-black"
      >
        {poster && (
          <Image
            source={poster}
            onError={onError}
            contentFit="cover"
            style={{ position: "absolute", inset: 0 }}
          />
        )}
        <View className="rounded-full bg-black/60 p-3">
          <Play color="#ffffff" fill="#ffffff" size={24} />
        </View>
      </Pressable>
      {playing && (
        <MediaViewer
          attachments={[attachment]}
          index={0}
          said={() => ({ from: "note", mine })}
          onClose={() => setPlaying(false)}
        />
      )}
    </>
  );
}
