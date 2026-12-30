import { formatDate } from "@tokuly/core/format";
import {
  isEmptyDay,
  markIndex,
  REPLAY_SPEEDS,
  type ReplaySpan,
  type ReplayState,
  replayMoved,
  replayPlayed,
  replayToggled,
  STEP_MS,
} from "@tokuly/core/happenings";
import { Pause, Play, RotateCcw } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Slider } from "#/components/slider";
import { usePlayClock } from "#/lib/play-clock";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";

const MINUTE = 60_000;
const STEP_MINUTES = 5;

/**
 * The player of a day (`ReplayState` of `@tokuly/core/happenings`), as the web's `DayPlayer`,
 * wherever one is played: on the map and on the day's page. It plays, pauses, goes to a time and
 * changes the speed; the screen draws what stands at the moment it is at, pauses it when nobody
 * looks. Its own controls go to the `start` of a second line; without any there is
 * one line.
 */
export function DayPlayer({
  state,
  onState,
  span,
  zone,
  still,
  onRetry,
  trying,
  start,
}: {
  state: ReplayState;
  onState(next: (state: ReplayState) => ReplayState): void;
  span: ReplaySpan;
  /** The account's: a day is cut and told on its calendar. */
  zone: string;
  /** Without motion: from one moment to the next instead of gliding. */
  still: boolean;
  /** The day could not be read: this in the place of playing. */
  onRetry?(): void;
  /** It is being read again. */
  trying?: boolean;
  start?: ReactNode;
}) {
  const { t, i18n } = useTranslation("map");
  const { colors } = useTheme();
  const { replay, at, playing, speed } = state;
  usePlayClock({
    playing,
    stepMs: still ? STEP_MS / speed : undefined,
    advance: (elapsed) => onState((state) => replayPlayed(state, elapsed, still)),
  });
  // The end of a day is its last minute, not the next day's first.
  // Before the day was read nobody knows where in it one is.
  const time = replay && formatDate(i18n.language, Math.min(at, span.to - 1), "time", zone);
  const ready = replay !== null && !isEmptyDay(replay);
  const minutes = Math.ceil((span.to - span.from) / MINUTE / STEP_MINUTES) * STEP_MINUTES;
  const move = (value: number) =>
    onState((state) =>
      replayMoved(
        state,
        still && replay
          ? (replay.marks[value] ?? span.to)
          : Math.min(span.to, span.from + value * MINUTE),
      ),
    );
  const Icon = onRetry ? RotateCcw : playing ? Pause : Play;
  const below = start !== undefined;
  const pace = (
    <Pressable
      testID="replay-speed"
      accessibilityRole="button"
      accessibilityLabel={t("replay.speed", { speed })}
      onPress={() => {
        const next = (REPLAY_SPEEDS.indexOf(speed) + 1) % REPLAY_SPEEDS.length;
        onState((state) => ({ ...state, speed: REPLAY_SPEEDS[next] ?? 1 }));
      }}
      className="h-11 w-12 items-center justify-center rounded-full active:bg-surface-2"
    >
      <Text maxFontSizeMultiplier={1.2} className="text-sm font-black text-ink">
        {speed}×
      </Text>
    </Pressable>
  );
  return (
    <>
      <View className={`flex-row items-center gap-2 ${below ? "pr-2" : ""}`}>
        <Pressable
          testID="replay-play"
          accessibilityRole="button"
          accessibilityLabel={t(
            onRetry ? "replay.retry" : playing ? "replay.pause" : "replay.play",
          )}
          accessibilityState={{
            disabled: !ready && !onRetry,
            busy: Boolean(onRetry && trying),
          }}
          disabled={!ready && !onRetry}
          onPress={onRetry ?? (() => onState(replayToggled))}
          className={`size-11 items-center justify-center rounded-full active:opacity-70 ${playing ? "bg-surface" : "bg-lime"} ${!ready && !onRetry ? "opacity-50" : ""}`}
          style={sticker(colors, "sm")}
        >
          {onRetry && trying ? (
            <ActivityIndicator size="small" color={INK_ON_BRIGHT} />
          ) : (
            <Icon size={20} color={playing ? colors.ink : INK_ON_BRIGHT} />
          )}
        </Pressable>
        <View className="flex-1">
          <Slider
            bare
            testID="replay-slider"
            label={t("replay.scrub")}
            valueText={time ?? ""}
            disabled={!ready}
            value={
              !replay
                ? undefined
                : still
                  ? markIndex(replay, at)
                  : Math.max(0, (at - span.from) / MINUTE)
            }
            max={still && replay ? Math.max(1, replay.marks.length - 1) : minutes}
            step={still ? 1 : STEP_MINUTES}
            onChange={move}
          />
        </View>
        <Text
          testID="replay-time"
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          className="w-16 text-right text-sm font-black text-ink"
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {time}
        </Text>
        {!below && pace}
      </View>
      {below && (
        <View className="flex-row items-center">
          {start}
          <View className="flex-1" />
          {pace}
        </View>
      )}
    </>
  );
}
