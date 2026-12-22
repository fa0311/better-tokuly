import { clampClipRange } from "@tokuly/core/live";
import { Minus, Plus } from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { IconButton } from "#/components/icon-button";
import { useTheme } from "#/lib/theme";
import { clock } from "./parts";

/** How much of the source the bar shows: a clip is a minute at most, so a finger still finds its ends. */
export const WINDOW_SECONDS = 180;
/** One press of − or +. */
const NUDGE_SECONDS = 0.5;

export interface ClipRange {
  start: number;
  end: number;
}
type End = keyof ClipRange;

/** The part of the source the bar shows: around the range, and the same one while the range fits in it. */
export function windowAround(range: ClipRange, min: number, max: number, shown?: number): number {
  const last = Math.max(min, max - WINDOW_SECONDS);
  if (shown !== undefined && range.start >= shown && range.end <= shown + WINDOW_SECONDS)
    return Math.min(Math.max(min, shown), last);
  const middle = (range.start + range.end) / 2;
  return Math.min(Math.max(min, middle - WINDOW_SECONDS / 2), last);
}

/** `12:03.4`: where an end is, to the tenth that can be set. */
function precise(seconds: number): string {
  return `${clock(Math.floor(seconds))}.${Math.floor((seconds % 1) * 10 + 0.001)}`;
}

/**
 * The stretch a clip is cut from, on a bar: each end is dragged by its handle or moved half a
 * second at a time. It is never longer than a minute; the end being moved takes the other along.
 * `onSettled` tells which end was let go.
 */
export function ClipRangePicker({
  min,
  max,
  range,
  onChange,
  onSettled,
}: {
  min: number;
  max: number;
  range: ClipRange;
  onChange(range: ClipRange): void;
  onSettled?(range: ClipRange, moved: End): void;
}) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const shown = useRef<number>(undefined);
  shown.current = windowAround(range, min, max, shown.current);
  const from = shown.current;
  const span = Math.max(0.1, Math.min(WINDOW_SECONDS, max - from));

  const moved = (which: End, to: number): ClipRange => {
    const next = clampClipRange(
      (which === "start" ? to : range.start) - min,
      (which === "end" ? to : range.end) - min,
      max - min,
      which,
    );
    return { start: next.start + min, end: next.end + min };
  };
  const nudge = (which: End, by: number) => {
    const next = moved(which, range[which] + by);
    onChange(next);
    onSettled?.(next, which);
  };

  return (
    <View testID="clip-range" className="gap-3">
      <Text testID="clip-length" className="text-center font-black text-ink">
        {t("clip.length", { seconds: (range.end - range.start).toFixed(1) })}
      </Text>
      <View
        // In from the page's edge, where the system's back gesture would take the drag.
        className="mx-7 h-14 rounded-xl border-2 border-ink bg-surface-3"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        <View
          className="absolute inset-y-0 items-center justify-center bg-lime"
          style={{
            left: `${((range.start - from) / span) * 100}%`,
            width: `${((range.end - range.start) / span) * 100}%`,
          }}
        />
        {width > 0 &&
          (["start", "end"] as const).map((which) => (
            <Handle
              key={which}
              which={which}
              at={range[which]}
              left={((range[which] - from) / span) * width}
              secondsPerPoint={span / width}
              onMove={(to) => onChange(moved(which, Math.min(from + span, Math.max(from, to))))}
              onEnd={() => onSettled?.(range, which)}
              onNudge={(by) => nudge(which, by)}
            />
          ))}
      </View>
      {(["start", "end"] as const).map((which) => {
        const label = t(`clip.${which}`);
        return (
          <View key={which} className="flex-row items-center gap-2 px-1">
            <Text className="flex-1 text-sm font-bold text-ink-soft">{label}</Text>
            <IconButton
              testID={`clip-${which}-earlier`}
              label={`${label} −${NUDGE_SECONDS}`}
              icon={<Minus size={18} color={colors.ink} />}
              onPress={() => nudge(which, -NUDGE_SECONDS)}
            />
            <Text
              testID={`clip-${which}`}
              className="min-w-20 text-center font-black text-ink"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {precise(range[which])}
            </Text>
            <IconButton
              testID={`clip-${which}-later`}
              label={`${label} +${NUDGE_SECONDS}`}
              icon={<Plus size={18} color={colors.ink} />}
              onPress={() => nudge(which, NUDGE_SECONDS)}
            />
          </View>
        );
      })}
    </View>
  );
}

const HANDLE_WIDTH = 44;

/** One end of the range: a grip as wide as a finger, its line exactly on the end. */
function Handle({
  which,
  at,
  left,
  secondsPerPoint,
  onMove,
  onEnd,
  onNudge,
}: {
  which: End;
  at: number;
  left: number;
  secondsPerPoint: number;
  onMove(to: number): void;
  onEnd(): void;
  onNudge(by: number): void;
}) {
  const { t } = useTranslation("live");
  const picked = useRef(0);
  const live = useRef({ at, secondsPerPoint, onMove, onEnd });
  live.current = { at, secondsPerPoint, onMove, onEnd };
  // The handle follows the finger from where it was picked up (on the JS thread: it is state).
  const pan = Gesture.Pan()
    .withTestId(`clip-pan-${which}`)
    .runOnJS(true)
    .activeOffsetX([-3, 3])
    .onStart(() => {
      picked.current = live.current.at;
    })
    .onUpdate((event) =>
      live.current.onMove(picked.current + event.translationX * live.current.secondsPerPoint),
    )
    .onEnd(() => live.current.onEnd());
  return (
    <GestureDetector gesture={pan}>
      <View
        testID={`clip-handle-${which}`}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={t(`clip.${which}`)}
        accessibilityValue={{ text: precise(at) }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          onNudge(event.nativeEvent.actionName === "increment" ? NUDGE_SECONDS : -NUDGE_SECONDS)
        }
        className="absolute inset-y-0 items-center"
        style={{ width: HANDLE_WIDTH, left: left - HANDLE_WIDTH / 2 }}
      >
        <View className="h-full w-3 items-center justify-center rounded-md bg-ink">
          <View className="h-5 w-0.5 rounded-full bg-surface" />
        </View>
      </View>
    </GestureDetector>
  );
}
