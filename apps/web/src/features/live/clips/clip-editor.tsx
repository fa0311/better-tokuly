import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type live, toMillis } from "@tokuly/api";
import {
  CLIP_MAX_SECONDS,
  CLIP_TITLE_LENGTH,
  type ClipRange,
  clipRecordingUrl,
  clipRequest,
  firstClipRange,
  liveClipWindow,
  moveClipRange,
  storeClip,
} from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { CLIP_FIELD_OF_REASON, clipTitleRule } from "@tokuly/core/live/rules";
import { Play, Scissors } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { useLeaveGuard } from "#/components/leave-guard";
import { Button } from "#/components/ui/button";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page } from "#/components/ui/page";
import { PaneSpinner } from "#/components/ui/spinner";
import { type PlayerHandle, playbackAgain, VideoPlayer } from "#/features/video";
import { attachVideo } from "#/lib/hls";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { clipClient, useStream } from "../api";
import { useArchiveVideo } from "../archive";
import { clock } from "../player/live-player";

/**
 * The range picker of a clip: a bar showing the chosen stretch of the
 * source, and a slider for each of its ends. The range never exceeds a
 * minute; the end being moved pulls the other along.
 */
function RangeTimeline({
  min,
  max,
  start,
  end,
  onChange,
}: {
  min: number;
  max: number;
  start: number;
  end: number;
  onChange(start: number, end: number): void;
}) {
  const { t } = useTranslation("live");
  const span = Math.max(0.1, max - min);
  const move = (which: keyof ClipRange, value: number) => {
    const next = moveClipRange({ start, end }, which, value, { min, max });
    onChange(next.start, next.end);
  };
  return (
    <div data-testid="clip-timeline">
      <div className="relative h-10 overflow-hidden rounded-xl border-2 border-ink bg-surface-3">
        <div
          className="absolute inset-y-0 bg-lime"
          style={{
            left: `${((start - min) / span) * 100}%`,
            width: `${((end - start) / span) * 100}%`,
          }}
        />
        <span className="absolute inset-0 grid place-items-center text-sm font-black text-[#17122b] tabular-nums">
          {t("clip.length", { seconds: (end - start).toFixed(1) })}
        </span>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {(["start", "end"] as const).map((which) => {
          const value = which === "start" ? start : end;
          return (
            <label key={which} className="flex flex-col gap-1 text-sm font-bold text-ink-soft">
              <span className="flex justify-between px-1">
                {t(which === "start" ? "clip.start" : "clip.end")}
                <span className="text-ink tabular-nums">{clock(value)}</span>
              </span>
              <input
                type="range"
                min={min}
                max={max}
                step={0.1}
                value={value}
                onChange={(event) => move(which, Number(event.target.value))}
                className="h-2 w-full cursor-pointer accent-[var(--brand)]"
                aria-valuetext={clock(value)}
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}

function ClipForm({
  defaultTitle,
  range,
  onSubmit,
}: {
  defaultTitle: string;
  range: ClipRange;
  onSubmit(clip: { title: string; adultsOnly: boolean }): Promise<live.CreateClipResponse>;
}) {
  const { t } = useTranslation("live");
  const navigate = useNavigate();
  const [first] = useState(range);
  const form = useAppForm({
    defaultValues: { title: defaultTitle.slice(0, CLIP_TITLE_LENGTH), adultsOnly: false },
    onSubmit: async ({ value, formApi }) => {
      try {
        const { clip } = await onSubmit(value);
        if (clip)
          await guard.leave(() =>
            navigate({ to: "/clip/$clipId", params: { clipId: clip.shortId } }),
          );
      } catch (error) {
        showRefusal(formApi, error, CLIP_FIELD_OF_REASON, "live");
      }
    },
  });
  const changed = useStore(form.store, (state) => !state.isDefaultValue);
  const guard = useLeaveGuard(changed || range.start !== first.start || range.end !== first.end);
  return (
    <form.AppForm>
      {guard.question}
      <form.Form className="mt-4 flex flex-col gap-3">
        <form.AppField name="title" validators={{ onChange: clipTitleRule }}>
          {(field) => (
            <field.TextField
              namespace="live"
              label={t("clip.titleLabel")}
              maxLength={CLIP_TITLE_LENGTH}
              hint={t("clip.titleHint", { max: CLIP_MAX_SECONDS })}
            />
          )}
        </form.AppField>

        <form.AppField name="adultsOnly">
          {(field) => (
            <field.Control>
              {(adultsOnly: boolean, change) => (
                <AdultsOnlySwitch checked={adultsOnly} onChange={change} />
              )}
            </field.Control>
          )}
        </form.AppField>

        <form.SubmitButton
          size="lg"
          disabled={range.end <= range.start}
          icon={<Scissors className="size-5" />}
        >
          {t("clip.publish")}
        </form.SubmitButton>
      </form.Form>
    </form.AppForm>
  );
}

function useCreateClip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: ReturnType<typeof clipRequest>) => clipClient().createClip(request),
    onSuccess: ({ clip }) => {
      say(LIVE_ANSWERS, "clip.created");
      if (clip) storeClip(queryClient, clip);
    },
  });
}

/** Cutting a clip out of a video (an archive included): play it, mark where the clip starts and ends. */
function VideoClipEditor({ videoId }: { videoId: string }) {
  const { t } = useTranslation("live");
  const query = useArchiveVideo(videoId);
  const player = useRef<PlayerHandle>(null);
  const create = useCreateClip();
  const duration = query.data?.playback?.durationSeconds ?? 0;
  const [range, setRange] = useState<{ start: number; end: number } | null>(null);
  const start = range?.start ?? 0;
  const end = range?.end ?? Math.min(duration, 30);
  const [previewing, setPreviewing] = useState(false);

  // Previewing plays the chosen stretch and stops at its end.
  useEffect(() => {
    if (!previewing) return;
    const timer = setInterval(() => {
      const handle = player.current;
      if (!handle) return;
      if (handle.currentTime() >= end || handle.paused()) {
        handle.pause();
        setPreviewing(false);
      }
    }, 100);
    return () => clearInterval(timer);
  }, [previewing, end]);

  if (notRead(query)) return <NotRead query={query} namespace="live" loading={<PaneSpinner />} />;
  const video = query.data;
  if (!video?.playback)
    return (
      <EmptyState emoji="🎞️" title={t("clip.sourceGoneTitle")} body={t("clip.sourceGoneBody")} />
    );
  const mark = (which: "start" | "end") => {
    const at = player.current?.currentTime() ?? 0;
    setRange(moveClipRange({ start, end }, which, at, { min: 0, max: duration }));
  };
  return (
    <>
      <VideoPlayer
        ref={player}
        source={video.playback}
        readAgain={playbackAgain(query)}
        title={video.summary?.title}
      />
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => mark("start")}>
          {t("clip.markStart")}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => mark("end")}>
          {t("clip.markEnd")}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          icon={<Play className="size-4" />}
          onClick={() => {
            player.current?.seek(start);
            void player.current?.play();
            setPreviewing(true);
          }}
        >
          {t("clip.preview")}
        </Button>
      </div>
      <div className="mt-4">
        <RangeTimeline
          min={0}
          max={duration}
          start={start}
          end={end}
          onChange={(nextStart, nextEnd) => {
            setRange({ start: nextStart, end: nextEnd });
            player.current?.seek(nextStart !== start ? nextStart : nextEnd);
          }}
        />
      </div>
      <ClipForm
        defaultTitle={video.summary?.title ?? ""}
        range={{ start, end }}
        onSubmit={(clip) => create.mutateAsync(clipRequest({ videoId }, clip, { start, end }))}
      />
    </>
  );
}

/** Plays a stretch of the recording of a stream on air. */
function ClipPreview({ url }: { url: string }) {
  const { t } = useTranslation("video");
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!video.current) return;
    setFailed(false);
    const source = { hlsUrl: url, mp4Url: () => "" };
    return attachVideo(video.current, source, { onFail: () => setFailed(true) });
  }, [url]);
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
      <video
        ref={video}
        controls
        playsInline
        className="size-full object-contain"
        data-testid="clip-preview"
      />
      {failed && (
        <p
          role="alert"
          className="absolute inset-0 grid place-items-center bg-black p-4 text-center text-sm font-bold text-white"
        >
          {t("player.failed")}
        </p>
      )}
    </div>
  );
}

/** Cutting a clip out of a stream that is on air: the last minutes up to the moment the viewer pressed "clip". */
function StreamClipEditor({ stream, at }: { stream: live.Stream; at: number }) {
  const { t } = useTranslation("live");
  const create = useCreateClip();
  const summary = stream.summary;
  const startedAtMs = summary?.startedAt ? toMillis(summary.startedAt) : Date.now();
  // The moment the editor opened is the end of what can be cut; the stream going on meanwhile changes nothing.
  const [bounds] = useState(() => liveClipWindow(at > 0 ? at : (Date.now() - startedAtMs) / 1000));
  const [range, setRange] = useState(() => firstClipRange(bounds, "end"));
  /** The stretch whose recording is loaded into the preview. */
  const [previewed, setPreviewed] = useState(range);
  // Renewed links (the stream is read again while it runs) do not start the preview over.
  const [recording] = useState(stream.playback?.dvrUrl);

  if (!summary || !recording)
    return <EmptyState emoji="📼" title={t("clip.noDvrTitle")} body={t("clip.noDvrBody")} />;
  const previewUrl = clipRecordingUrl(recording, startedAtMs, previewed);
  return (
    <>
      <ClipPreview url={previewUrl} />
      <div className="mt-4">
        <RangeTimeline
          min={bounds.min}
          max={bounds.max}
          start={range.start}
          end={range.end}
          onChange={(start, end) => setRange({ start, end })}
        />
      </div>
      <Button
        className="mt-3"
        variant="secondary"
        size="sm"
        icon={<Play className="size-4" />}
        disabled={previewed.start === range.start && previewed.end === range.end}
        onClick={() => setPreviewed(range)}
      >
        {t("clip.previewRange")}
      </Button>
      <ClipForm
        defaultTitle={summary.title}
        range={range}
        onSubmit={(clip) => create.mutateAsync(clipRequest({ streamId: summary.id }, clip, range))}
      />
    </>
  );
}

/** `/live/clips/new?stream=<id>&at=<seconds>` or `?video=<id>`: cut a clip and publish it. */
export function ClipEditorScreen({
  streamId,
  videoId,
  at,
}: {
  streamId: string;
  videoId: string;
  at: number;
}) {
  const { t } = useTranslation("live");
  const stream = useStream(videoId ? "" : streamId);
  return (
    <Page title={t("clip.editorTitle")} back={streamId ? `/live/${streamId}` : "/live"}>
      {videoId ? (
        <VideoClipEditor videoId={videoId} />
      ) : !streamId ? (
        <EmptyState emoji="✂️" title={t("clip.noSourceTitle")} body={t("clip.noSourceBody")} />
      ) : stream.data ? (
        <StreamClipEditor stream={stream.data} at={at} />
      ) : (
        <NotRead query={stream} namespace="live" />
      )}
    </Page>
  );
}
