import { media } from "@tokuly/api";
import { playTime, waveformBars } from "@tokuly/core/chat";
import { byteSize } from "@tokuly/core/format/bytes";
import { useEvent, useEventListener } from "expo";
import { useVideoPlayer } from "expo-video";
import { CircleAlert, Download, FileText, Pause, Play } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Linking, Pressable, Text, View } from "react-native";
import { BeingChecked, OwnPicture } from "#/components/being-checked";
import { Spinner } from "#/components/page";
import { SERVER_URL } from "#/lib/config";
import { pictureUrl } from "#/lib/picture";
import { useTheme } from "#/lib/theme";

/** One attachment of a message each: a picture or a video as a tile, a voice message, a file. */

/** An address of this server in full. */
export const absolute = (url: string) => (url.startsWith("/") ? `${SERVER_URL}${url}` : url);

export const isVideo = (attachment: media.Attachment) => attachment.kind === media.AssetKind.VIDEO;

/** How far a file is that this phone opens itself before it can be used (a secret talk's). */
export interface OpenedHere {
  open(): void;
  busy: boolean;
  /** What is said in place of one that is not there. */
  problem?: string;
  /** Only where trying again may help. */
  retry?(): void;
}

export interface TileProps {
  attachment: media.Attachment;
  mine: boolean;
  width: number;
  height: number;
  /** It stands alone, with room for words. */
  single: boolean;
  label: string;
  onPress?(): void;
  /** The message's menu: what is drawn here takes the press, so the bubble under it gets none. */
  onLongPress?(): void;
}

/** A picture or a video in the room it has, whether its picture is there or not. */
export function VisualTile({
  attachment,
  mine,
  width,
  height,
  single,
  label,
  onPress,
  onLongPress,
  busy,
  problem,
  memoryOnly,
}: TileProps & {
  /** Its picture is on the way to this phone. */
  busy?: boolean;
  /** Said in place of the picture; `onPress` is then what may help. */
  problem?: string;
  /** The picture never goes into the app's files. */
  memoryOnly?: boolean;
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const moving = isVideo(attachment);
  const picture = moving ? attachment.video?.poster : attachment.image;
  const failed = attachment.status === media.AssetStatus.FAILED;
  const said = problem ?? (failed ? t("media.failed") : undefined);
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
      testID={moving ? "message-video" : "message-photo"}
      accessibilityRole="imagebutton"
      accessibilityLabel={said ?? (processing ? t("media.processing") : label)}
      accessibilityState={{ busy }}
      disabled={failed || processing || !onPress}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={300}
      style={{ width, height, borderRadius: single ? 16 : 0, overflow: "hidden" }}
      className="items-center justify-center bg-surface-3"
    >
      {picture && !said && (
        <OwnPicture
          image={picture}
          mine={mine}
          checked={<BeingChecked wide={single} />}
          source={pictureUrl(picture, width) ?? absolute(picture.url)}
          cachePolicy={memoryOnly ? "memory" : undefined}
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
      {moving && !said && <View className="absolute inset-0 bg-black/15" />}
      {said ? (
        <View className="items-center gap-1 p-2">
          <CircleAlert size={24} color={colors["ink-soft"]} />
          <Text className="text-center text-xs font-bold text-ink-soft">{said}</Text>
        </View>
      ) : processing ? (
        <View className="flex-row items-center gap-2 rounded-full bg-black/60 px-3 py-1.5">
          <Spinner />
          <Text className="text-xs font-bold text-white">{t("media.processing")}</Text>
        </View>
      ) : moving ? (
        <View className="size-12 items-center justify-center rounded-full bg-black/55">
          <Play color="#ffffff" fill="#ffffff" size={24} />
        </View>
      ) : null}
      {moving && seconds > 0 && (
        <Text className="absolute right-1.5 bottom-1.5 overflow-hidden rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] font-bold text-white">
          {playTime(seconds)}
        </Text>
      )}
    </Pressable>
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
  sought,
}: {
  source: string;
  onPlaying(playing: boolean): void;
  onPosition(seconds: number, duration: number): void;
  /** Each tap on play/pause counts up. */
  toggled: number;
  /** Where the listener moved to, in seconds, a new one each time. */
  sought: { at: number } | undefined;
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
  // The parent's callback is new each time.
  useEffect(() => onPlaying(isPlaying), [isPlaying]);
  // Before the first play too: it starts from where the listener moved to.
  useEffect(() => {
    if (sought) player.currentTime = sought.at;
  }, [sought]);
  // A tap, not the player, moves this.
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

/** How far a screen reader's step moves, as the web's arrow keys. */
const STEP_SECONDS = 2;

/**
 * A voice message: play/pause, the waveform filling as it plays, and the time. A press on the
 * waveform moves there, as on the web.
 */
export function VoicePlayer({
  attachment,
  mine,
  onLongPress,
  opened,
}: {
  attachment: media.Attachment;
  mine: boolean;
  /** The message's menu: what is drawn here takes the press, so the bubble under it gets none. */
  onLongPress?(): void;
  /** Of one that is opened on this phone first, at the tap that plays it. */
  opened?: OpenedHere;
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const [toggled, setToggled] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [measured, setMeasured] = useState(0);
  const [sought, setSought] = useState<{ at: number }>();
  const [waveWidth, setWaveWidth] = useState(0);
  const duration = attachment.video?.durationSeconds || measured;
  const bars = waveformBars(attachment.waveform, 32);
  const progress = duration > 0 ? Math.min(1, position / duration) : 0;
  const problem = opened?.problem;
  const waiting = toggled > 0 && opened?.busy;
  const tint = mine ? colors["on-brand"] : colors["word-brand"];
  const seek = (seconds: number) => {
    const at = Math.min(duration, Math.max(0, seconds));
    setSought({ at });
    setPosition(at);
  };
  return (
    <View testID="voice-message" className="w-56 max-w-full flex-row items-center gap-2.5">
      <Pressable
        testID="voice-toggle"
        accessibilityRole="button"
        accessibilityLabel={problem ?? (playing ? t("media.pause") : t("media.play"))}
        accessibilityState={{ busy: waiting, disabled: problem !== undefined && !opened?.retry }}
        disabled={problem !== undefined && !opened?.retry}
        onPress={() => {
          if (problem) return opened?.retry?.();
          if (waiting) return;
          opened?.open();
          setToggled((count) => count + 1);
        }}
        onLongPress={onLongPress}
        delayLongPress={300}
        className={`size-10 items-center justify-center rounded-full ${mine ? "bg-on-brand" : "bg-brand"}`}
      >
        {problem ? (
          <CircleAlert size={18} color={mine ? colors["word-brand"] : colors["on-brand"]} />
        ) : waiting ? (
          <ActivityIndicator size="small" color={mine ? colors.brand : colors["on-brand"]} />
        ) : playing ? (
          <Pause
            size={18}
            color={mine ? colors["word-brand"] : colors["on-brand"]}
            fill={mine ? colors["word-brand"] : colors["on-brand"]}
          />
        ) : (
          <Play
            size={18}
            color={mine ? colors["word-brand"] : colors["on-brand"]}
            fill={mine ? colors["word-brand"] : colors["on-brand"]}
          />
        )}
      </Pressable>
      <View className="min-w-0 flex-1 gap-0.5">
        <Pressable
          testID="voice-seek"
          accessibilityRole="adjustable"
          accessibilityLabel={t("media.seek")}
          accessibilityValue={{ text: playTime(position) }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={({ nativeEvent: { actionName } }) =>
            seek(position + (actionName === "increment" ? STEP_SECONDS : -STEP_SECONDS))
          }
          disabled={!duration}
          onLayout={({ nativeEvent: { layout } }) => setWaveWidth(layout.width)}
          onPress={({ nativeEvent: { locationX } }) =>
            waveWidth > 0 && seek((locationX / waveWidth) * duration)
          }
          onLongPress={onLongPress}
          delayLongPress={300}
          className="h-8 flex-row items-center gap-[2px]"
        >
          {bars.map((height, index) => (
            <View
              key={index}
              // The place of a press is told within the waveform, not within one bar.
              pointerEvents="none"
              style={{
                flex: 1,
                height: `${Math.round(height * 100)}%`,
                borderRadius: 999,
                backgroundColor: tint,
                opacity: index / bars.length < progress ? 1 : 0.4,
              }}
            />
          ))}
        </Pressable>
        <Text
          numberOfLines={1}
          className={`text-[11px] font-bold ${mine ? "text-on-brand/80" : "text-ink-soft"}`}
        >
          {problem ?? playTime(playing || position > 0 ? position : duration)}
        </Text>
      </View>
      {toggled > 0 && attachment.url !== "" && (
        <VoiceSound
          source={absolute(attachment.url)}
          toggled={toggled}
          sought={sought}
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
export function FileRow({
  attachment,
  mine,
  onLongPress,
  opened,
}: {
  attachment: media.Attachment;
  mine: boolean;
  /** The message's menu: what is drawn here takes the press, so the bubble under it gets none. */
  onLongPress?(): void;
  /** Of one that is opened on this phone first, at the tap that asks for it. */
  opened?: OpenedHere;
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const name = attachment.fileName || t("preview.file");
  const size = Number(attachment.sizeBytes);
  const problem = opened?.problem;
  const press = problem ? opened?.retry : opened?.open;
  return (
    <Pressable
      testID="message-file"
      accessibilityRole="button"
      accessibilityLabel={`${name} · ${problem ?? t("media.download")}`}
      accessibilityState={{ busy: opened?.busy }}
      disabled={opened ? opened.busy || !press : !attachment.url}
      onPress={() => (opened ? press?.() : void Linking.openURL(absolute(attachment.url)))}
      onLongPress={onLongPress}
      delayLongPress={300}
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
        {(size > 0 || problem) && (
          <Text
            numberOfLines={1}
            className={`text-xs ${mine ? "text-on-brand/75" : "text-ink-soft"}`}
          >
            {problem ?? byteSize(size)}
          </Text>
        )}
      </View>
      {opened?.busy ? (
        <View style={{ width: 18, height: 18 }}>
          <ActivityIndicator size={18} color={mine ? colors["on-brand"] : colors["ink-soft"]} />
        </View>
      ) : problem ? (
        <CircleAlert size={18} color={mine ? colors["on-brand"] : colors["ink-soft"]} />
      ) : (
        <Download size={18} color={mine ? colors["on-brand"] : colors["ink-faint"]} />
      )}
    </Pressable>
  );
}
