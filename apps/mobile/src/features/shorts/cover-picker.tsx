import { clock } from "@tokuly/core/shorts";
import { useEventListener } from "expo";
import { Image } from "expo-image";
import { useVideoPlayer, type VideoThumbnail, VideoView } from "expo-video";
import { ImagePlus } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { Slider } from "#/components/slider";
import { useAddMedia } from "#/features/media/add-media";
import type { LocalFile } from "#/features/media/upload";
import { RECORDED_BUFFER } from "#/lib/playback";
import { useTheme } from "#/lib/theme";

/** Which picture stands for a short. */
export type CoverChoice =
  /** The frame the server picks. */
  | { kind: "poster" }
  /** The frame at this moment of the video (seconds from its start). */
  | { kind: "frame"; seconds: number }
  /** A picture of the creator's own. */
  | { kind: "image"; file: LocalFile };

/** The picture of the creator's own a posted short has: shown, never sent again. */
export type SavedImage = { kind: "saved"; uri: string | undefined };

/** How many frames the filmstrip shows, and how wide each is made, in pixels. */
const FRAMES = 6;
const FRAME_WIDTH = 160;

/**
 * Chooses the cover, as the web's: left to the server, a frame picked on a filmstrip of the video
 * (with a slider for the moments in between), or a picture from the phone.
 */
export function CoverPicker({
  src,
  duration,
  value,
  onChange,
}: {
  /** The video to take frames from. A stream has no filmstrip: preview and slider choose. */
  src: string;
  /** Its length in seconds; without one it is read from the video. */
  duration?: number;
  value: CoverChoice | SavedImage;
  onChange(value: CoverChoice): void;
}) {
  const { t } = useTranslation("shorts");
  const { colors } = useTheme();
  const adder = useAddMedia({
    rules: { kinds: ["image"], max: 1, aspect: 9 / 16 },
    onAdd: ([picked]) =>
      picked &&
      onChange({
        kind: "image",
        file: { uri: picked.uri, name: picked.name, type: picked.contentType },
      }),
  });
  return (
    <View className="gap-3">
      <ChoiceChips<CoverChoice["kind"]>
        wrap
        testID="cover-kind"
        label={t("form.cover.label")}
        value={value.kind === "saved" ? "image" : value.kind}
        onChange={(kind) => {
          if (kind === "image") adder.openLibrary();
          else onChange(kind === "frame" ? { kind, seconds: 0 } : { kind });
        }}
        options={[
          { value: "poster", label: t("form.cover.poster") },
          { value: "frame", label: t("form.cover.frame") },
          { value: "image", label: t("form.cover.image") },
        ]}
      />
      {value.kind === "poster" && (
        <Text className="text-sm text-ink-soft">{t("form.cover.posterHint")}</Text>
      )}
      {(value.kind === "image" || value.kind === "saved") && (
        <View className="flex-row items-center gap-3">
          <View className="aspect-[9/16] w-24 overflow-hidden rounded-2xl border-2 border-ink">
            <Image
              testID="cover-image"
              accessibilityLabel={t("form.cover.preview")}
              source={value.kind === "saved" ? value.uri : value.file.uri}
              contentFit="cover"
              style={{ flex: 1 }}
            />
          </View>
          <Button
            size="sm"
            variant="secondary"
            icon={<ImagePlus size={16} color={colors.ink} />}
            onPress={adder.openLibrary}
          >
            {t("form.cover.replace")}
          </Button>
        </View>
      )}
      {value.kind === "frame" && (
        <FramePicker
          src={src}
          duration={duration}
          seconds={value.seconds}
          onChange={(seconds) => onChange({ kind: "frame", seconds })}
        />
      )}
      {adder.node}
    </View>
  );
}

/** The chosen moment itself, the filmstrip, and the slider between its frames. */
function FramePicker({
  src,
  duration: told,
  seconds: chosen,
  onChange,
}: {
  src: string;
  duration?: number;
  seconds: number;
  onChange(seconds: number): void;
}) {
  const { t } = useTranslation("shorts");
  const [read, setRead] = useState(0);
  const length = Math.max(0.1, told || read);
  const seconds = Math.min(length, chosen);
  const step = length / FRAMES;
  const [frames, setFrames] = useState<VideoThumbnail[]>([]);
  const player = useVideoPlayer(src, (made) => {
    made.bufferOptions = RECORDED_BUFFER;
    made.muted = true;
    made.currentTime = seconds;
  });

  useEffect(() => {
    player.currentTime = seconds;
  }, [player, seconds]);
  // What was asked before the video was there has not moved it.
  useEventListener(player, "statusChange", ({ status }) => {
    if (status === "readyToPlay" && Math.abs(player.currentTime - seconds) > 0.05)
      player.currentTime = seconds;
  });
  useEventListener(player, "sourceLoad", ({ duration }) => setRead(duration));
  const measured = Boolean(told || read);
  useEffect(() => {
    if (!measured) return;
    let gone = false;
    const times = Array.from({ length: FRAMES }, (_, index) => step * (index + 0.5));
    player.generateThumbnailsAsync(times, { maxWidth: FRAME_WIDTH }).then(
      (made) => {
        if (!gone) setFrames(made);
      },
      // Without a filmstrip the slider and the preview still choose the moment.
      () => {},
    );
    return () => {
      gone = true;
    };
  }, [player, step, measured]);

  return (
    <View className="flex-row gap-3">
      <View
        accessible
        accessibilityLabel={t("form.cover.preview")}
        className="aspect-[9/16] w-24 overflow-hidden rounded-2xl border-2 border-ink bg-black"
      >
        <VideoView
          player={player}
          nativeControls={false}
          contentFit="cover"
          // Two video views on a page: a texture is cut by the rounded frame, a surface is not.
          surfaceType="textureView"
          style={{ flex: 1 }}
        />
      </View>
      <View className="min-w-0 flex-1 justify-center gap-2">
        {/* It has its room before its frames are read, so that the slider under it stays where it is. */}
        <View
          testID="cover-filmstrip"
          className="h-16 overflow-hidden rounded-2xl border-2 border-ink bg-surface-3"
        >
          {frames.length > 0 && (
            <View className="flex-1 flex-row">
              {frames.map((frame, index) => {
                const time = step * (index + 0.5);
                const selected = Math.min(FRAMES - 1, Math.floor(seconds / step)) === index;
                return (
                  <Pressable
                    key={time}
                    testID={`cover-frame-${index}`}
                    accessibilityRole="button"
                    accessibilityLabel={t("form.cover.at", { time: clock(time) })}
                    accessibilityState={{ selected }}
                    onPress={() => onChange(time)}
                    className="flex-1"
                  >
                    <Image source={frame} contentFit="cover" style={{ flex: 1 }} />
                    {selected && <View className="absolute inset-0 border-4 border-brand" />}
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
        <Slider
          testID="cover-position"
          label={t("form.cover.position")}
          valueText={clock(seconds)}
          max={Math.round(length * 10)}
          value={Math.round(seconds * 10)}
          onChange={(tenths) => onChange(tenths / 10)}
        />
        <Text className="text-sm text-ink-soft">
          {t("form.cover.frameHint", { time: clock(seconds) })}
        </Text>
      </View>
    </View>
  );
}
