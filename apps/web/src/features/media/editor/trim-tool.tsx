import { Slider as BaseSlider } from "@base-ui/react/slider";
import { durationLimit } from "@tokuly/core/errors";
import { MEDIA_ANSWERS } from "@tokuly/core/media/answers";
import { useEffect, useRef, useState } from "react";
import { Spinner } from "#/components/ui/spinner";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { ToolButtons } from "./tool-buttons";
import { trimVideo, videoDuration } from "./trim";

/** The shortest part that can be kept, in seconds. */
const MIN_LENGTH = 1;

/**
 * Trim: a preview that loops over the part kept and a range to drag along the video, never longer
 * than the surface's limit (`maxSeconds`). The cut happens in the browser (`trim.ts`).
 */
export function TrimTool({
  file,
  maxSeconds,
  onApply,
  applyLabel,
  onCancel,
  cancelLabel,
  cancelKeeps,
}: {
  file: File;
  maxSeconds?: number;
  onApply(file: File): void;
  applyLabel: string;
  onCancel(): void;
  cancelLabel: string;
  /** Leaving the tool uses the file as it is. */
  cancelKeeps: boolean;
}) {
  const { t, i18n } = useTranslation("media");
  const video = useRef<HTMLVideoElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [range, setRange] = useState<[number, number]>([0, 0]);
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    const created = URL.createObjectURL(file);
    setUrl(created);
    return () => URL.revokeObjectURL(created);
  }, [file]);

  // The container knows the length even where the element cannot play the file.
  useEffect(() => {
    let cancelled = false;
    videoDuration(file).then(
      (seconds) => {
        if (cancelled) return;
        setDuration(seconds);
        setRange([0, maxSeconds ? Math.min(seconds, maxSeconds) : seconds]);
      },
      () => !cancelled && setDuration(Number.NaN),
    );
    return () => {
      cancelled = true;
    };
  }, [file, maxSeconds]);

  // The preview loops over the part kept.
  const kept = useRef(range);
  kept.current = range;
  const onTime = () => {
    const element = video.current;
    if (!element) return;
    const [start, end] = kept.current;
    if (element.currentTime >= end || element.currentTime < start - 0.5)
      element.currentTime = start;
  };

  const change = (next: number[], thumb: number) => {
    let [start = 0, end = 0] = next;
    // Never longer than the limit: the other end follows the one being dragged.
    if (maxSeconds && end - start > maxSeconds) {
      if (thumb === 0) end = start + maxSeconds;
      else start = end - maxSeconds;
    }
    setRange([start, end]);
    if (video.current) video.current.currentTime = thumb === 0 ? start : Math.max(start, end - 1);
  };

  const apply = async () => {
    setProgress(0);
    try {
      onApply(await trimVideo(file, range[0], range[1], { onProgress: setProgress }));
    } catch (error) {
      // Why, for whoever looks into it: the browser's console and a test's trace keep it.
      console.error("trim: the video could not be cut", error);
      say(MEDIA_ANSWERS, "editor.trim.failed");
    } finally {
      setProgress(null);
    }
  };

  const unreadable = duration !== null && !Number.isFinite(duration);
  const length = range[1] - range[0];
  const busy = progress !== null;
  return (
    <div className="flex flex-col gap-3" data-testid="trim-tool">
      <p className="text-sm text-ink-soft">
        {maxSeconds
          ? `${t("editor.trim.lead")} (${t("camera.limit", { limit: durationLimit(i18n, maxSeconds) })})`
          : t("editor.trim.lead")}
      </p>
      <div className="sticker relative mx-auto aspect-video w-full overflow-hidden rounded-2xl bg-black">
        {url && (
          <video
            ref={video}
            src={url}
            autoPlay
            muted
            playsInline
            loop
            onTimeUpdate={onTime}
            className="size-full object-contain"
          />
        )}
        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-black/60 text-white">
            <span className="flex items-center gap-2 font-black">
              <Spinner className="size-5" />
              {t("editor.trim.working")} {Math.round((progress ?? 0) * 100)}%
            </span>
          </div>
        )}
      </div>
      {unreadable ? (
        <p className="text-sm font-bold text-danger">{t("editor.trim.unsupported")}</p>
      ) : duration === null ? (
        <div className="grid h-11 place-items-center">
          <Spinner className="size-5" />
        </div>
      ) : (
        <>
          <BaseSlider.Root
            value={range}
            onValueChange={(next, details) =>
              Array.isArray(next) && change(next, details.activeThumbIndex)
            }
            min={0}
            max={duration}
            step={0.1}
            minStepsBetweenValues={MIN_LENGTH * 10}
            disabled={busy}
            thumbAlignment="edge"
            className="w-full"
          >
            <BaseSlider.Control
              data-base-ui-swipe-ignore=""
              className="flex h-11 w-full touch-none select-none items-center data-[disabled]:opacity-50"
            >
              <BaseSlider.Track className="h-4 w-full rounded-full border-2 border-ink bg-surface-3">
                <BaseSlider.Indicator className="rounded-full bg-lime" />
                {[0, 1].map((index) => (
                  <BaseSlider.Thumb
                    key={index}
                    index={index}
                    aria-label={t("editor.trim.window")}
                    getAriaValueText={(_, value) => clock(value)}
                    className="size-8 rounded-full border-[2.5px] border-ink bg-surface shadow-pop-sm has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand"
                  />
                ))}
              </BaseSlider.Track>
            </BaseSlider.Control>
          </BaseSlider.Root>
          <p className="text-center text-sm font-bold tabular-nums" aria-live="polite">
            {t("editor.trim.range", {
              from: clock(range[0]),
              to: clock(range[1]),
              length: clock(length),
            })}
          </p>
        </>
      )}
      <ToolButtons
        changed={duration !== null && !unreadable && length < duration}
        cancelKeeps={cancelKeeps}
        cancelLabel={cancelLabel}
        onCancel={onCancel}
        applyLabel={applyLabel}
        onApply={() => void apply()}
        ready={duration !== null && !unreadable && length >= MIN_LENGTH}
        busy={busy}
      />
    </div>
  );
}

/** m:ss.s */
function clock(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds - minutes * 60;
  return `${minutes}:${rest.toFixed(1).padStart(4, "0")}`;
}
