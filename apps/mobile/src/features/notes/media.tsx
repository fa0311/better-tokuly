import { media, type notes } from "@tokuly/api";
import { useEventListener } from "expo";
import { Image } from "expo-image";
import { useVideoPlayer, type VideoPlayer, VideoView } from "expo-video";
import { Play } from "lucide-react-native";
import { type ReactElement, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import { scheduleOnRN } from "react-native-worklets";
import { fitContainer, Gallery } from "react-native-zoom-toolkit";
import { BeingChecked, OwnPicture } from "#/components/being-checked";
import { FullScreenModal, useScreenInsets } from "#/components/full-screen-modal";
import { SCRIM_FADE, Scrim } from "#/components/scrim";
import { SystemBars } from "#/components/system-bars";
import { type MediaSaid, ViewerControls } from "#/features/media/viewer-actions";
import { useMe } from "#/features/session/store";
import { SERVER_URL } from "#/lib/config";
import { useLayout } from "#/lib/layout";
import { pictureUrl } from "#/lib/picture";
import { RECORDED_BUFFER, useRenditionLimit } from "#/lib/playback";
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
      <PhotoViewer
        attachments={attachments}
        index={opened}
        mine={mine}
        said={() => ({ from: "note", mine })}
        onClose={() => setOpened(undefined)}
      />
    </View>
  );
}

/**
 * The photos full screen (notes, chat), as a gallery (`react-native-zoom-toolkit`): swipe or tap
 * the sides to move, pinch or double tap to look closer, pull down to close.
 */
export function PhotoViewer({
  attachments,
  index,
  mine = false,
  said,
  note,
  caption,
  memoryOnly = false,
  drawn,
  onMove,
  onClose,
}: {
  attachments: media.Attachment[];
  index: number | undefined;
  /** The viewer posted them: one that is withheld says so. */
  mine?: boolean;
  /** Where the photo at `index` is from: whether it may be saved and sent out goes by it. Nothing while that is not known. */
  said(index: number): MediaSaid | undefined;
  /** A line at the top. */
  note?: string;
  /** What is said under the photo at `index`: who sent it, and with which words. */
  caption?(index: number): string | undefined;
  /** The pictures never go into the app's files. */
  memoryOnly?: boolean;
  /** Draws a photo that is not simply at an address (a secret talk's, opened on this phone). */
  drawn?(attachment: media.Attachment): ReactElement;
  /** Another photo came into view. */
  onMove?(index: number): void;
  onClose(): void;
}) {
  const { t } = useTranslation("notes");
  const insets = useScreenInsets();
  const [at, setAt] = useState(index ?? 0);
  const [shownFor, setShownFor] = useState(index);
  if (index !== shownFor) {
    setShownFor(index);
    setAt(index ?? 0);
  }
  const words = caption?.(at);
  const several = attachments.length > 1;
  return (
    <FullScreenModal visible={index !== undefined} animation="fade" onClose={onClose}>
      <View
        className="flex-1 bg-black"
        testID="photo-viewer"
        accessibilityLabel={t("media.viewer")}
      >
        <SystemBars on="dark" />
        <Gallery
          data={attachments}
          keyExtractor={(attachment, position) => attachment.assetId || String(position)}
          initialIndex={index ?? 0}
          onIndexChange={(index) => {
            setAt(index);
            onMove?.(index);
          }}
          // Let go after pulling a photo down: the viewer closes.
          onVerticalPull={({ released, translateY }) => {
            "worklet";
            if (released && translateY > PULL_TO_CLOSE) scheduleOnRN(onClose);
          }}
          renderItem={(attachment) =>
            drawn?.(attachment) ?? (
              <ViewerPhoto attachment={attachment} mine={mine} memoryOnly={memoryOnly} />
            )
          }
        />
        <ViewerControls shown={attachments[at]} said={said(at)} note={note} onClose={onClose} />
        {(words || several) && (
          <View
            pointerEvents="none"
            className="absolute inset-x-0 bottom-0 items-center gap-2 px-4"
            style={{ paddingTop: SCRIM_FADE, paddingBottom: insets.bottom + 16 }}
          >
            <Scrim from="bottom" />
            {words && (
              <Text
                testID="photo-viewer-caption"
                numberOfLines={3}
                className="text-center text-base text-white"
              >
                {words}
              </Text>
            )}
            {/* Under the words: it stays where it is while they change from photo to photo. */}
            {several && (
              <Text testID="photo-viewer-position" className="font-black text-white">
                {at + 1} / {attachments.length}
              </Text>
            )}
          </View>
        )}
      </View>
    </FullScreenModal>
  );
}

/** How far down a photo is pulled before letting go closes the viewer. */
const PULL_TO_CLOSE = 80;

/** The address the viewer shows a photo from. */
export const viewerPicture = (attachment: media.Attachment): string =>
  pictureUrl(attachment.image, 480) ?? absolute(attachment.url);

/**
 * One photo of the viewer, in a box of its own shape (the gallery zooms and pans within the
 * box): the stored size, or the picture's once it has loaded.
 */
export function ViewerPhoto({
  attachment,
  mine,
  memoryOnly,
}: {
  attachment: media.Attachment;
  mine: boolean;
  memoryOnly: boolean;
}) {
  const { height } = useWindowDimensions();
  const window = { width: useLayout().width, height };
  const stored = attachment.image;
  const [ratio, setRatio] = useState(
    stored && stored.width > 0 && stored.height > 0 ? stored.width / stored.height : undefined,
  );
  const box = ratio ? fitContainer(ratio, window) : window;
  return (
    <OwnPicture
      image={stored}
      mine={mine}
      checked={
        <View style={box}>
          <BeingChecked wide onDark />
        </View>
      }
      source={viewerPicture(attachment)}
      cachePolicy={memoryOnly ? "memory" : undefined}
      contentFit="contain"
      style={box}
      onLoad={({ source }) => {
        if (!ratio && source.width > 0 && source.height > 0) setRatio(source.width / source.height);
      }}
    />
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
        <VideoModal
          attachment={attachment}
          said={{ from: "note", mine }}
          onClose={() => setPlaying(false)}
        />
      )}
    </>
  );
}

/** An attached video full screen, from the stream, the file, or the copy still on the phone. */
export function VideoModal({
  attachment,
  said,
  note,
  onPlaying,
  onClose,
}: {
  attachment: media.Attachment;
  said: MediaSaid | undefined;
  note?: string;
  onPlaying?(): void;
  onClose(): void;
}) {
  const source = attachment.video?.hlsUrl || attachment.video?.mp4Url || attachment.url;
  return (
    <PlayerModal
      source={absolute(source)}
      video={attachment.video}
      shown={attachment}
      said={said}
      note={note}
      onPlaying={onPlaying}
      onClose={onClose}
    />
  );
}

/**
 * Where a film stands full screen: clear of the navigation bar, under which the player's own controls would lie.
 * What waits in its place stands in the same `room`, so the picture does not move as the film starts.
 */
export function useFilmRoom() {
  const { bottom, left, right } = useScreenInsets();
  const { height } = useWindowDimensions();
  return {
    style: { paddingBottom: bottom, paddingLeft: left, paddingRight: right },
    room: { width: useLayout().width - left - right, height: height - bottom },
  };
}

/** A video (or a recording) playing full screen with the native controls. */
export function PlayerModal({
  source,
  video,
  shown,
  said,
  note,
  onPlaying,
  onClose,
}: {
  source: string;
  /** What is known of it: its size picks the quality. */
  video?: media.VideoInfo;
  /** The upload it is, and where it is from: whether it may be saved and sent out goes by them. */
  shown?: media.Attachment;
  said?: MediaSaid;
  /** A line at the top. */
  note?: string;
  /** It has loaded and starts. */
  onPlaying?(): void;
  onClose(): void;
}) {
  const player = useVideoPlayer(source, (created) => {
    created.bufferOptions = RECORDED_BUFFER;
    created.play();
  });
  useRenditionLimit(player, video);
  const { style } = useFilmRoom();
  return (
    <FullScreenModal visible animation="fade" onClose={onClose}>
      <View testID="film" className="flex-1 bg-black" style={style}>
        <SystemBars on="dark" />
        <VideoView player={player} style={{ flex: 1 }} nativeControls contentFit="contain" />
        <ViewerControls shown={shown} said={said} note={note} onClose={onClose} />
        {onPlaying && <Loaded player={player} onLoaded={onPlaying} />}
      </View>
    </FullScreenModal>
  );
}

function Loaded({ player, onLoaded }: { player: VideoPlayer; onLoaded(): void }) {
  useEventListener(player, "statusChange", ({ status }) => {
    if (status === "readyToPlay") onLoaded();
  });
  return null;
}
