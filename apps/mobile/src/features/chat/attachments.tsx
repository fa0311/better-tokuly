import { media } from "@tokuly/api";
import { playTime, waveformBars } from "@tokuly/core/chat";
import { byteSize } from "@tokuly/core/format/bytes";
import { useEvent, useEventListener } from "expo";
import { useVideoPlayer } from "expo-video";
import { CircleAlert, Download, FileText, Pause, Play } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, Text, View } from "react-native";
import { BeingChecked, OwnPicture } from "#/components/being-checked";
import { Spinner } from "#/components/page";
import type { MediaSaid } from "#/features/media/viewer-actions";
import { PhotoViewer, VideoModal } from "#/features/notes/media";
import { SERVER_URL } from "#/lib/config";
import { pictureUrl } from "#/lib/picture";
import { useTheme } from "#/lib/theme";

/** How a message's attachments are drawn: pictures and videos as tiles, a voice message, files. */

const absolute = (url: string) => (url.startsWith("/") ? `${SERVER_URL}${url}` : url);

const isVideo = (attachment: media.Attachment) => attachment.kind === media.AssetKind.VIDEO;
const isAudio = (attachment: media.Attachment) => attachment.kind === media.AssetKind.AUDIO;

/** A picture, an animation or a video: what is drawn as a tile. */
export function isVisual(attachment: media.Attachment): boolean {
  return isVideo(attachment) || Boolean(attachment.image);
}

/**
 * How wide a message's pictures are together. The row says it itself: one that wraps takes all the
 * width there is, and the pictures of an own message would hang in its middle.
 */
const VISUALS_WIDTH = 220;
const VISUALS_GAP = 4;

/** Pictures and videos side by side: a picture opens the viewer, a video plays full screen. */
function Visuals({
  attachments,
  mine,
  passing,
}: {
  attachments: media.Attachment[];
  mine: boolean;
  passing: boolean;
}) {
  const { t } = useTranslation("chat");
  const { t: tn } = useTranslation("notes");
  const [photo, setPhoto] = useState<number>();
  const [video, setVideo] = useState<media.Attachment>();
  const visuals = attachments.filter(isVisual);
  if (visuals.length === 0) return null;
  const said: MediaSaid = { from: "message", mine, passing };
  const photos = visuals.filter((attachment) => !isVideo(attachment));
  const single = visuals.length === 1;
  const width = single ? VISUALS_WIDTH : (VISUALS_WIDTH - VISUALS_GAP) / 2;
  return (
    <View
      className={`flex-row flex-wrap ${mine ? "justify-end" : ""}`}
      style={{ width: VISUALS_WIDTH, gap: VISUALS_GAP }}
    >
      {visuals.map((attachment, index) => {
        const moving = isVideo(attachment);
        const picture = moving ? attachment.video?.poster : attachment.image;
        const size = moving ? attachment.video : attachment.image;
        const ratio = size?.width && size.height ? size.width / size.height : moving ? 16 / 9 : 1;
        const height = single ? width / Math.min(2, Math.max(0.5, ratio)) : width;
        const failed = attachment.status === media.AssetStatus.FAILED;
        // A video on its way up plays from the phone; one the server is still working on waits.
        const processing =
          moving &&
          !attachment.video?.mp4Url &&
          !attachment.video?.hlsUrl &&
          (attachment.status === media.AssetStatus.PROCESSING ||
            attachment.status === media.AssetStatus.UPLOADING);
        const seconds = attachment.video?.durationSeconds ?? 0;
        // A sized box with the picture filling it, as a note's photos: an image sized only by
        // its aspect ratio is laid out but never drawn on Android.
        return (
          <Pressable
            key={attachment.assetId || `${index}`}
            testID={moving ? "message-video" : "message-photo"}
            accessibilityRole="imagebutton"
            accessibilityLabel={
              moving
                ? failed
                  ? t("media.failed")
                  : processing
                    ? t("media.processing")
                    : t("media.openVideo")
                : tn("media.open", {
                    index: photos.indexOf(attachment) + 1,
                    count: photos.length,
                  })
            }
            disabled={failed || processing}
            onPress={() => (moving ? setVideo(attachment) : setPhoto(photos.indexOf(attachment)))}
            style={{ width, height, borderRadius: 14, overflow: "hidden" }}
            className="items-center justify-center bg-black"
          >
            {picture && (
              <OwnPicture
                image={picture}
                mine={mine}
                checked={<BeingChecked wide={single} />}
                source={pictureUrl(picture, width) ?? absolute(picture.url)}
                placeholder={picture.thumbhash ? { thumbhash: picture.thumbhash } : undefined}
                contentFit="cover"
                style={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                  backgroundColor: picture.dominantColor || "#e4def5",
                }}
              />
            )}
            {failed ? (
              <View className="items-center gap-1 p-2">
                <CircleAlert size={22} color="#ffffff" />
                <Text className="text-center text-xs font-bold text-white">
                  {t("media.failed")}
                </Text>
              </View>
            ) : processing ? (
              <View className="flex-row items-center gap-2 rounded-full bg-black/60 px-3 py-1.5">
                <Spinner />
                <Text className="text-xs font-bold text-white">{t("media.processing")}</Text>
              </View>
            ) : moving ? (
              <View className="rounded-full bg-black/60 p-3">
                <Play color="#ffffff" fill="#ffffff" size={22} />
              </View>
            ) : null}
            {moving && seconds > 0 && (
              <Text className="absolute right-1.5 bottom-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] font-bold text-white">
                {playTime(seconds)}
              </Text>
            )}
          </Pressable>
        );
      })}
      <PhotoViewer
        attachments={photos}
        index={photo}
        said={() => said}
        mine={mine}
        onClose={() => setPhoto(undefined)}
      />
      {video && <VideoModal attachment={video} said={said} onClose={() => setVideo(undefined)} />}
    </View>
  );
}

/** Only one voice message plays at a time: starting one pauses the other. */
let pauseOther: (() => void) | undefined;

/** The sound itself, made at the first tap: a conversation full of voice messages holds no players. */
function VoiceSound({
  source,
  onPlaying,
  onPosition,
  toggled,
}: {
  source: string;
  onPlaying(playing: boolean): void;
  onPosition(seconds: number, duration: number): void;
  /** Each tap on play/pause counts up. */
  toggled: number;
}) {
  const player = useVideoPlayer(source, (created) => {
    created.timeUpdateEventInterval = 0.25;
  });
  const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing });
  useEventListener(player, "timeUpdate", (event) => onPosition(event.currentTime, player.duration));
  useEventListener(player, "playToEnd", () => {
    player.pause();
    player.currentTime = 0;
    onPosition(0, player.duration);
  });
  // biome-ignore lint/correctness/useExhaustiveDependencies: the parent's callback is new each time.
  useEffect(() => onPlaying(isPlaying), [isPlaying]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: a tap, not the player, moves this.
  useEffect(() => {
    const pause = () => player.pause();
    if (player.playing) {
      player.pause();
      return;
    }
    if (pauseOther && pauseOther !== pause) pauseOther();
    pauseOther = pause;
    player.play();
    return () => {
      if (pauseOther === pause) pauseOther = undefined;
    };
  }, [toggled]);
  return null;
}

/** A voice message: play/pause, the waveform filling as it plays, and the time. */
function VoicePlayer({ attachment, mine }: { attachment: media.Attachment; mine: boolean }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const [toggled, setToggled] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [measured, setMeasured] = useState(0);
  const duration = attachment.video?.durationSeconds || measured;
  const bars = waveformBars(attachment.waveform, 32);
  const progress = duration > 0 ? Math.min(1, position / duration) : 0;
  const tint = mine ? colors["on-brand"] : colors.brand;
  return (
    <View testID="voice-message" className="w-56 max-w-full flex-row items-center gap-2.5">
      <Pressable
        testID="voice-toggle"
        accessibilityRole="button"
        accessibilityLabel={playing ? t("media.pause") : t("media.play")}
        onPress={() => setToggled((count) => count + 1)}
        className={`size-10 items-center justify-center rounded-full ${mine ? "bg-on-brand" : "bg-brand"}`}
      >
        {playing ? (
          <Pause size={18} color={mine ? colors.brand : colors["on-brand"]} />
        ) : (
          <Play size={18} color={mine ? colors.brand : colors["on-brand"]} />
        )}
      </Pressable>
      <View className="min-w-0 flex-1 gap-0.5">
        <View className="h-8 flex-row items-center gap-[2px]">
          {bars.map((height, index) => (
            <View
              key={index}
              style={{
                flex: 1,
                height: `${Math.round(height * 100)}%`,
                borderRadius: 999,
                backgroundColor: tint,
                opacity: index / bars.length < progress ? 1 : 0.4,
              }}
            />
          ))}
        </View>
        <Text className={`text-[11px] font-bold ${mine ? "text-on-brand/80" : "text-ink-soft"}`}>
          {playTime(playing || position > 0 ? position : duration)}
        </Text>
      </View>
      {toggled > 0 && (
        <VoiceSound
          source={absolute(attachment.url)}
          toggled={toggled}
          onPlaying={setPlaying}
          onPosition={(seconds, length) => {
            setPosition(seconds);
            if (Number.isFinite(length) && length > 0) setMeasured(length);
          }}
        />
      )}
    </View>
  );
}

/** A file: its name and its size; a tap hands it to the system to open or keep. */
function FileRow({ attachment, mine }: { attachment: media.Attachment; mine: boolean }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const name = attachment.fileName || t("preview.file");
  const size = Number(attachment.sizeBytes);
  return (
    <Pressable
      testID="message-file"
      accessibilityRole="button"
      accessibilityLabel={`${name} · ${t("media.download")}`}
      disabled={!attachment.url}
      onPress={() => void Linking.openURL(absolute(attachment.url))}
      className="w-60 max-w-full flex-row items-center gap-3"
    >
      <View
        className={`size-10 items-center justify-center rounded-xl ${mine ? "bg-on-brand/20" : "bg-surface-2"}`}
      >
        <FileText size={20} color={mine ? colors["on-brand"] : colors["ink-soft"]} />
      </View>
      <View className="min-w-0 flex-1">
        <Text
          numberOfLines={1}
          className={`text-sm font-bold ${mine ? "text-on-brand" : "text-ink"}`}
        >
          {name}
        </Text>
        {size > 0 && (
          <Text className={`text-xs ${mine ? "text-on-brand/75" : "text-ink-soft"}`}>
            {byteSize(size)}
          </Text>
        )}
      </View>
      <Download size={18} color={mine ? colors["on-brand"] : colors["ink-faint"]} />
    </Pressable>
  );
}

/** Everything a message carries, in the order a person reads it: what is seen, what is heard, what is kept. */
export function Attachments({
  attachments,
  mine,
  passing,
}: {
  attachments: media.Attachment[];
  mine: boolean;
  /** They go away again by themselves (a POV answer nobody saved): nobody keeps them. */
  passing: boolean;
}) {
  if (attachments.length === 0) return null;
  const rest = attachments.filter((attachment) => !isVisual(attachment));
  return (
    <>
      <Visuals attachments={attachments} mine={mine} passing={passing} />
      {rest.map((attachment, index) =>
        isAudio(attachment) ? (
          <VoicePlayer key={attachment.assetId || index} attachment={attachment} mine={mine} />
        ) : (
          <FileRow key={attachment.assetId || index} attachment={attachment} mine={mine} />
        ),
      )}
    </>
  );
}
