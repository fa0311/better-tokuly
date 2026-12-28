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
import { Pause, Play, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { Slider } from "#/components/ui/slider";
import { cn } from "#/lib/cn";
import { usePlayback } from "#/lib/playback";
import { useTranslation } from "#/lib/use-translation";

const MINUTE = 60_000;
/** What an arrow key moves the slider by, and Page Up and Down. */
const STEP_MINUTES = 5;
const LARGE_STEP_MINUTES = 60;

export const clockAt = (ms: number, zone: string, language: string): string =>
  new Date(ms).toLocaleTimeString(language, {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
  });

/**
 * The player of a day (`ReplayState` of `@tokuly/core/happenings`), wherever one is played: on the
 * map and on the day's page. It plays, pauses, goes to a time and changes the speed; the screen
 * draws what stands at the moment it is at. Its own controls go to the `start` and the `end` of a
 * second line; without any there is one line.
 */
export function DayPlayer({
  state,
  onState,
  span,
  zone,
  still,
  onRetry,
  start,
  end,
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
  start?: ReactNode;
  end?: ReactNode;
}) {
  const { t, i18n } = useTranslation("map");
  const { replay, at, playing, speed } = state;
  usePlayback({
    playing,
    stepMs: still ? STEP_MS / speed : undefined,
    advance: (elapsed) => onState((state) => replayPlayed(state, elapsed, still)),
    pause: () => onState((state) => ({ ...state, playing: false })),
  });
  // The end of a day is its last minute, not the next day's first.
  const time = clockAt(replay ? Math.min(at, span.to - 1) : span.from, zone, i18n.language);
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
  const below = Boolean(start || end);
  const pace = (
    <PlayerButton
      label={t("replay.speed", { speed })}
      testId="replay-speed"
      className="w-12 text-sm tabular-nums"
      onClick={() => {
        const next = (REPLAY_SPEEDS.indexOf(speed) + 1) % REPLAY_SPEEDS.length;
        onState((state) => ({ ...state, speed: REPLAY_SPEEDS[next] ?? 1 }));
      }}
    >
      {speed}×
    </PlayerButton>
  );
  return (
    <>
      <div className={cn("flex items-center gap-2", below && "pr-2")}>
        <button
          type="button"
          aria-label={t(onRetry ? "replay.retry" : playing ? "replay.pause" : "replay.play")}
          data-testid="replay-play"
          disabled={!ready && !onRetry}
          onClick={onRetry ?? (() => onState(replayToggled))}
          className={cn(
            "pressable grid size-11 shrink-0 place-items-center rounded-full border-2 border-ink disabled:opacity-50",
            playing ? "bg-surface" : "bg-lime text-[#17122b]",
          )}
        >
          {onRetry ? (
            <RotateCcw className="size-5" />
          ) : playing ? (
            <Pause className="size-5" />
          ) : (
            <Play className="size-5" />
          )}
        </button>
        <Slider
          className="min-w-0 flex-1"
          label={t("replay.scrub")}
          valueText={time}
          disabled={!ready}
          value={
            !replay ? 0 : still ? markIndex(replay, at) : Math.max(0, (at - span.from) / MINUTE)
          }
          max={still && replay ? replay.marks.length - 1 : minutes}
          step={still ? 1 : STEP_MINUTES}
          largeStep={still ? 5 : LARGE_STEP_MINUTES}
          onChange={move}
        />
        <span
          data-testid="replay-time"
          className="w-17 shrink-0 text-right text-sm font-black tabular-nums"
        >
          {time}
        </span>
        {!below && pace}
      </div>
      {below && (
        <div className="flex items-center">
          {start}
          <span className="flex-1" />
          {pace}
          {end}
        </div>
      )}
    </>
  );
}

/** A control on the second line of the player. */
export function PlayerButton({
  label,
  onClick,
  disabled,
  className,
  children,
  testId,
}: {
  label: string;
  onClick(): void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
  testId?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      data-testid={testId}
      className={cn(
        "grid h-10 min-w-10 shrink-0 place-items-center rounded-full font-black hover:bg-surface-2 disabled:opacity-40",
        className,
      )}
    >
      {children}
    </button>
  );
}
