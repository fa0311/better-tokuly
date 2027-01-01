import { media, type notes } from "@tokuly/api";
import { Image } from "expo-image";
import { Play } from "lucide-react-native";
import { type ReactElement, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View, type ViewStyle } from "react-native";
import { BeingChecked, OwnPicture } from "#/components/being-checked";
import { MediaViewer } from "#/features/media/viewer";
import { useMe } from "#/features/session/store";
import { SERVER_URL } from "#/lib/config";
import { pictureUrl } from "#/lib/picture";
import { useOwnPicture } from "#/lib/withheld";

const absolute = (url: string) => (url.startsWith("/") ? `${SERVER_URL}${url}` : url);

/** What a lone picture may be as a shape: its own, within what a timeline can take. */
const ALONE = { least: 0.75, most: 2, high: 448 };
/** As many pictures as a card shows; a note has no more. */
const SHOWN = 10;

/**
 * A note's photos or its one video, as a poster that plays full screen. As on the web: one picture
 * keeps its own shape, two stand side by side, three and four share a box, more stand in rows of
 * three. A tap opens them full screen; a sensitive one stays covered until it is tapped.
 */
export function NoteMedia({ note }: { note: notes.Note }) {
  const { t } = useTranslation("notes");
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set());
  const [opened, setOpened] = useState<number>();
  const me = useMe();
  // Its poster is told about a picture or video of theirs that is being checked.
  const mine = note.author?.id !== undefined && note.author.id === me?.user?.id;
  const attachments = note.attachments.filter(
    (attachment) => attachment.status !== media.AssetStatus.FAILED,
  );
  if (attachments.length === 0) return null;
  const about = (attachment: media.Attachment) =>
    note.attachmentDetails.find((details) => details.assetId === attachment.assetId);
  const hidden = (attachment: media.Attachment) =>
    Boolean(about(attachment)?.sensitive) && !revealed.has(attachment.assetId);
  const reveal = (attachment: media.Attachment) =>
    setRevealed(new Set([...revealed, attachment.assetId]));

  const video = attachments.find((attachment) => attachment.kind === media.AssetKind.VIDEO);
  if (video)
    return hidden(video) ? (
      <Pressable
        testID="note-media-sensitive"
        accessibilityRole="button"
        accessibilityLabel={t("media.revealSensitive")}
        onPress={() => reveal(video)}
        className="aspect-video overflow-hidden rounded-2xl"
      >
        <Covered />
      </Pressable>
    ) : (
      <VideoTile attachment={video} mine={mine} />
    );

  const shown = attachments.slice(0, SHOWN);
  const tile = (attachment: media.Attachment, style: ViewStyle) => {
    const index = attachments.indexOf(attachment);
    const covered = hidden(attachment);
    return (
      <Pressable
        key={attachment.assetId || index}
        testID={covered ? "note-media-sensitive" : undefined}
        accessibilityRole={covered ? "button" : "imagebutton"}
        accessibilityLabel={
          covered
            ? t("media.revealSensitive")
            : about(attachment)?.altText ||
              t("media.open", { index: index + 1, count: attachments.length })
        }
        onPress={() => (covered ? reveal(attachment) : setOpened(index))}
        style={style}
      >
        {covered ? (
          <Covered />
        ) : (
          <OwnPicture
            image={attachment.image}
            mine={mine}
            checked={<BeingChecked wide={shown.length === 1} />}
            source={
              pictureUrl(attachment.image, shown.length === 1 ? 400 : 240) ??
              absolute(attachment.url)
            }
            contentFit="cover"
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: attachment.image?.dominantColor || "#e4def5",
            }}
          />
        )}
      </Pressable>
    );
  };
  return (
    <View testID="note-pictures" className="overflow-hidden rounded-2xl">
      {boxOf(shown, tile)}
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

/** The pictures of a note in the shape their number has. */
function boxOf(
  shown: media.Attachment[],
  tile: (attachment: media.Attachment, style: ViewStyle) => ReactElement,
): ReactElement {
  const [first, second, ...others] = shown;
  if (first && !second) {
    const { width = 0, height = 0 } = first.image ?? {};
    const shape =
      width && height ? Math.min(ALONE.most, Math.max(ALONE.least, width / height)) : 4 / 3;
    return tile(first, {
      width: "100%",
      maxWidth: ALONE.high * shape,
      aspectRatio: shape,
      borderRadius: 16,
      overflow: "hidden",
    });
  }
  if (first && second && shown.length <= 4) {
    // Two columns of one box: of three, the first has a column of its own.
    const columns =
      shown.length === 4
        ? [
            [first, ...others.slice(0, 1)],
            [second, ...others.slice(1)],
          ]
        : [[first], [second, ...others]];
    return (
      <View className="flex-row gap-1" style={{ aspectRatio: 1.6 }}>
        {columns.map((column, at) => (
          <View key={at} className="flex-1 gap-1">
            {column.map((attachment) => tile(attachment, { flex: 1 }))}
          </View>
        ))}
      </View>
    );
  }
  return (
    <View className="gap-1">
      {Array.from({ length: Math.ceil(shown.length / 3) }, (_, row) => (
        <View key={row} className="flex-row gap-1">
          {[0, 1, 2].map((place) => {
            const attachment = shown[row * 3 + place];
            const style: ViewStyle = { flex: 1, aspectRatio: 1 };
            return attachment ? tile(attachment, style) : <View key={place} style={style} />;
          })}
        </View>
      ))}
    </View>
  );
}

/** What lies in the place of a sensitive picture until it is asked for. */
function Covered() {
  const { t } = useTranslation("notes");
  return (
    <View className="size-full items-center justify-center bg-surface-3 p-1">
      <Text className="text-center text-xs font-black text-ink-soft">
        🙈 {t("media.sensitive")}
      </Text>
    </View>
  );
}

/** Media inside a quote: small squares, a play mark on a video. They do not open; the quote itself does. */
export function EmbeddedMedia({ note }: { note: notes.Note }) {
  const me = useMe();
  const mine = note.author?.id !== undefined && note.author.id === me?.user?.id;
  if (note.attachments.length === 0) return null;
  return (
    <View testID="quote-media" className="flex-row gap-1.5" pointerEvents="none">
      {note.attachments.slice(0, 4).map((attachment, index) => {
        const video = attachment.kind === media.AssetKind.VIDEO;
        const image = video ? attachment.video?.poster : attachment.image;
        const hidden = note.attachmentDetails.some(
          (details) => details.assetId === attachment.assetId && details.sensitive,
        );
        return (
          <View
            key={attachment.assetId || index}
            className="size-16 items-center justify-center overflow-hidden rounded-xl border-2 border-ink bg-surface-3"
          >
            {hidden ? (
              <Text>🙈</Text>
            ) : (
              <OwnPicture
                image={image}
                mine={mine}
                checked={<BeingChecked />}
                source={pictureUrl(image, 64) ?? absolute(attachment.url)}
                contentFit="cover"
                style={{ width: "100%", height: "100%" }}
              />
            )}
            {video && (
              <View className="absolute inset-0 items-center justify-center bg-black/55">
                <Play size={20} color="#ffffff" fill="#ffffff" />
              </View>
            )}
          </View>
        );
      })}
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
