import {
  extendStroke,
  filterMatrix,
  framePoint,
  type Size,
  startStroke,
  strokePath,
  undoStroke,
  VLOG_FILTERS,
  VLOG_INKS,
  type VlogInk,
  type VlogLook,
} from "@tokuly/core/moments";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { useVideoPlayer, VideoView } from "expo-video";
import { Undo2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Svg, { Defs, FeColorMatrix, Filter, G, Image, Path } from "react-native-svg";
import { ChoiceChips } from "#/components/choice-chips";
import { ColorSwatches } from "#/components/color-swatches";
import { IconButton } from "#/components/icon-button";
import { useOwnFilm } from "#/lib/film-heard";
import { useUprightClip } from "#/lib/layout";
import { RECORDED_BUFFER } from "#/lib/playback";
import { useTheme } from "#/lib/theme";
import { deleteFile } from "#/platform/transfer";

const FILTER = "vlog-look";

/**
 * The filmed clip on a loop with its look, framed as everybody will see it, and the filter and the
 * pen under it. The look is only shown here: the server makes it part of the video. The phone
 * colours no playing video, so with a filter the clip's first picture stands for it.
 */
export function LookEditor({
  uri,
  look,
  onChange,
  disabled,
}: {
  uri: string;
  look: VlogLook;
  onChange(change: (look: VlogLook) => VlogLook): void;
  disabled: boolean;
}) {
  const { t } = useTranslation("moments");
  const { colors } = useTheme();
  const player = useVideoPlayer(uri, (created) => {
    created.bufferOptions = RECORDED_BUFFER;
    created.loop = true;
    created.play();
  });
  useOwnFilm(player, true);
  const still = useFirstPicture(player);
  const [box, setBox] = useState<Size>({ width: 0, height: 0 });
  const [ink, setInk] = useState<VlogInk>();
  const matrix = filterMatrix(look.filter);
  const upright = useUprightClip();

  const pen = Gesture.Pan()
    .withTestId("vlog-pen")
    .runOnJS(true)
    .enabled(ink !== undefined && still !== undefined && !disabled)
    .maxPointers(1)
    .minDistance(0)
    .onBegin(({ x, y }) => {
      if (!still || !ink) return;
      const point = framePoint(box, still, x, y);
      onChange((look) => startStroke(look, ink, point));
    })
    .onUpdate(({ x, y }) => {
      if (!still) return;
      const point = framePoint(box, still, x, y);
      onChange((look) => extendStroke(look, point));
    });

  return (
    <>
      <GestureDetector gesture={pen}>
        <View
          testID="vlog-canvas"
          collapsable={false}
          onLayout={({ nativeEvent: { layout } }) =>
            setBox({ width: layout.width, height: layout.height })
          }
          style={upright}
          className="aspect-[3/4] w-4/5 self-center overflow-hidden rounded-card bg-black"
        >
          {/* The video would take the touch itself, and swallow the first press after a line. */}
          <View pointerEvents="none" className="flex-1">
            <VideoView
              testID="vlog-preview"
              player={player}
              style={{ width: "100%", height: "100%" }}
              nativeControls={false}
              contentFit="cover"
            />
          </View>
          {still && (
            <View pointerEvents="none" className="absolute inset-0">
              <Svg
                width="100%"
                height="100%"
                viewBox={`0 0 ${still.width} ${still.height}`}
                preserveAspectRatio="xMidYMid slice"
              >
                {matrix && (
                  <>
                    <Defs>
                      <Filter id={FILTER} x="0" y="0" width="100%" height="100%">
                        <FeColorMatrix type="matrix" values={matrix} />
                      </Filter>
                    </Defs>
                    <Image
                      testID="vlog-filtered"
                      href={{ uri: still.uri }}
                      width={still.width}
                      height={still.height}
                      filter={`url(#${FILTER})`}
                    />
                  </>
                )}
                <G fill="none" strokeLinecap="round" strokeLinejoin="round">
                  {look.strokes.map((stroke, index) => (
                    <Path
                      // A line is only ever added or taken off at the end.
                      key={index}
                      testID="vlog-stroke"
                      d={strokePath(stroke, still)}
                      stroke={stroke.color}
                      strokeWidth={stroke.width * still.width}
                    />
                  ))}
                </G>
              </Svg>
            </View>
          )}
        </View>
      </GestureDetector>
      <ChoiceChips
        testID="vlog-filter"
        label={t("vlog.look.filter")}
        options={VLOG_FILTERS.map(({ value, label }) => ({ value, label: t(label) }))}
        value={look.filter}
        onChange={(filter) => {
          if (!disabled) onChange((look) => ({ ...look, filter }));
        }}
      />
      <View className="gap-1">
        <View className="flex-row items-center justify-between gap-2">
          <ColorSwatches
            testID="vlog-ink"
            colors={VLOG_INKS.map(({ value }) => value)}
            value={ink ?? ""}
            onChange={(color) => setInk(VLOG_INKS.find(({ value }) => value === color)?.value)}
            label={(color) => t(VLOG_INKS.find(({ value }) => value === color)!.label)}
          />
          <IconButton
            testID="vlog-undo"
            look="bar"
            label={t("vlog.look.undo")}
            icon={<Undo2 size={22} color={colors.ink} />}
            disabled={disabled || look.strokes.length === 0}
            onPress={() => onChange(undoStroke)}
          />
        </View>
        <Text className="text-sm text-ink-soft">{t("vlog.look.drawHint")}</Text>
      </View>
    </>
  );
}

/** The first picture of what `player` plays, as a file of the app's cache while the screen is up. */
function useFirstPicture(player: ReturnType<typeof useVideoPlayer>) {
  const [still, setStill] = useState<Size & { uri: string }>();
  useEffect(() => {
    let gone = false;
    let made: string | undefined;
    const make = async () => {
      const [first] = await player.generateThumbnailsAsync(0);
      if (!first || gone) return;
      const picture = await ImageManipulator.manipulate(first).renderAsync();
      const { uri, width, height } = await picture.saveAsync({ format: SaveFormat.JPEG });
      made = uri;
      if (gone) deleteFile(uri);
      else setStill({ uri, width, height });
    };
    // A clip the phone cannot decode has no picture: it is posted without a filter or a drawing.
    make().catch(() => {});
    return () => {
      gone = true;
      if (made) deleteFile(made);
      setStill(undefined);
    };
  }, [player]);
  return still;
}
