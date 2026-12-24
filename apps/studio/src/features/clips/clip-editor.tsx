import { Slider } from "@base-ui/react/slider";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type live, type media, toMillis } from "@tokuly/api";
import { ADULTS_ONLY } from "@tokuly/core/actions";
import {
  CLIP_MAX_SECONDS,
  CLIP_TITLE_LENGTH,
  type ClipRange,
  type ClipSource,
  clipRecordingUrl,
  clipRequest,
  clipSourceOf,
  firstClipRange,
  liveClipWindow,
  liveQueries,
  moveClipRange,
  storeClip,
} from "@tokuly/core/live";
import { formatClock } from "@tokuly/core/video";
import { Play, Scissors } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "#/components/button";
import { Dialog } from "#/components/dialog";
import { CheckRow, TextInput } from "#/components/fields";
import { LoadFailed } from "#/components/load-failed";
import { RECORDING_BOX, Recording } from "#/components/recording";
import { clipClient, videoClient } from "#/lib/api";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";

/** Cuts a clip of up to a minute out of a stream on air or its archive, as on the web. */
export function ClipEditorDialog({
  stream,
  open,
  onClose,
  onMade,
}: {
  stream: live.Stream;
  open: boolean;
  onClose(): void;
  onMade(clipId: string): void;
}) {
  const { t } = useTranslation("live");
  return (
    <Dialog open={open} onClose={onClose} title={t("clip.editorTitle")} wide>
      {/* The dialog mounts it per opening: it cuts from what there is then. */}
      <Editor
        stream={stream}
        onMade={(clipId) => {
          onClose();
          onMade(clipId);
        }}
      />
    </Dialog>
  );
}

function Editor({ stream, onMade }: { stream: live.Stream; onMade(clipId: string): void }) {
  const { t } = useTranslation("live");
  // The stream may end, or get new playback links, while the clip is being cut.
  const [{ source, dvrUrl, startedAt }] = useState(() => ({
    source: clipSourceOf(stream),
    dvrUrl: stream.playback?.dvrGetUrl ?? "",
    startedAt: stream.summary?.startedAt ? toMillis(stream.summary.startedAt) : 0,
  }));
  const title = stream.summary?.title ?? "";
  if (!source) return <p className="text-sm text-ink-soft">{t("clip.noDvrBody")}</p>;
  if ("videoId" in source) return <FromArchive source={source} title={title} onMade={onMade} />;
  return (
    <FromLive source={source} dvrUrl={dvrUrl} startedAt={startedAt} title={title} onMade={onMade} />
  );
}

function FromArchive({
  source,
  title,
  onMade,
}: {
  source: ClipSource & { videoId: string };
  title: string;
  onMade(clipId: string): void;
}) {
  const { t } = useTranslation("live");
  const query = useQuery(liveQueries.archive(videoClient, source.videoId));
  if (query.isPending) return <div className="h-96 animate-pulse rounded-2xl bg-surface-2" />;
  if (query.isLoadingError) return <LoadFailed query={query} />;
  const playback = query.data?.playback;
  if (!playback)
    return (
      <div className="py-6 text-center">
        <p className="font-black">{t("clip.sourceGoneTitle")}</p>
        <p className="mt-1 text-sm text-ink-soft">{t("clip.sourceGoneBody")}</p>
      </div>
    );
  return <ArchiveCutter source={source} playback={playback} title={title} onMade={onMade} />;
}

function ArchiveCutter({
  source,
  playback,
  title,
  onMade,
}: {
  source: ClipSource;
  playback: media.VideoInfo;
  title: string;
  onMade(clipId: string): void;
}) {
  const { t } = useTranslation("live");
  const bounds = { min: 0, max: playback.durationSeconds };
  const [range, setRange] = useState(() => firstClipRange(bounds, "start"));
  const player = useRef<HTMLVideoElement>(null);

  // Playing the clip stops at its end.
  const [previewing, setPreviewing] = useState(false);
  useEffect(() => {
    if (!previewing) return;
    const timer = setInterval(() => {
      const video = player.current;
      if (!video || (video.currentTime < range.end && !video.paused)) return;
      video.pause();
      setPreviewing(false);
    }, 100);
    return () => clearInterval(timer);
  }, [previewing, range.end]);

  const mark = (which: keyof ClipRange) =>
    setRange(moveClipRange(range, which, player.current?.currentTime ?? 0, bounds));
  return (
    <div className="flex flex-col gap-3" data-testid="clip-editor">
      <Recording ref={player} source={playback} title={title} />
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => mark("start")}>
          {t("clip.markStart")}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => mark("end")}>
          {t("clip.markEnd")}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          icon={<Play />}
          onClick={() => {
            const video = player.current;
            if (!video) return;
            video.currentTime = range.start;
            void video.play().then(
              () => setPreviewing(true),
              () => {},
            );
          }}
        >
          {t("clip.preview")}
        </Button>
      </div>
      <RangeSlider
        {...bounds}
        range={range}
        onChange={(next, moved) => {
          setRange(next);
          if (player.current) player.current.currentTime = next[moved];
        }}
      />
      <Publish defaultTitle={title} source={source} range={range} onMade={onMade} />
    </div>
  );
}

/** The last minutes up to the moment the editor opened: the stream going on changes nothing. */
function FromLive({
  source,
  dvrUrl,
  startedAt,
  title,
  onMade,
}: {
  source: ClipSource;
  dvrUrl: string;
  startedAt: number;
  title: string;
  onMade(clipId: string): void;
}) {
  const { t } = useTranslation("live");
  const [bounds] = useState(() => liveClipWindow((Date.now() - startedAt) / 1000));
  const [range, setRange] = useState(() => firstClipRange(bounds, "end"));
  /** The stretch in the player: a recording of its own, so it is asked for only when wanted. */
  const [played, setPlayed] = useState(range);
  const url = clipRecordingUrl(dvrUrl, startedAt, played);
  return (
    <div className="flex flex-col gap-3" data-testid="clip-editor">
      <video
        key={url}
        src={url}
        controls
        playsInline
        aria-label={title}
        className={cn(RECORDING_BOX, "rounded-control bg-black")}
        data-testid="recording"
      />
      <Button
        className="self-start"
        variant="secondary"
        size="sm"
        icon={<Play />}
        disabled={played.start === range.start && played.end === range.end}
        onClick={() => setPlayed(range)}
      >
        {t("clip.previewRange")}
      </Button>
      <RangeSlider {...bounds} range={range} onChange={setRange} />
      <Publish defaultTitle={title} source={source} range={range} onMade={onMade} />
    </div>
  );
}

const ENDS = ["start", "end"] as const;

/** The stretch to cut, on a bar with a handle at each end; the end being moved takes the other along. */
function RangeSlider({
  min,
  max,
  range,
  onChange,
}: {
  min: number;
  max: number;
  range: ClipRange;
  onChange(range: ClipRange, moved: keyof ClipRange): void;
}) {
  const { t } = useTranslation("live");
  return (
    <Slider.Root
      value={[range.start, range.end]}
      min={min}
      max={max}
      step={0.1}
      largeStep={5}
      thumbCollisionBehavior="none"
      onValueChange={(value, { activeThumbIndex }) => {
        const moved = ENDS[activeThumbIndex] ?? "start";
        onChange(
          moveClipRange(range, moved, value[activeThumbIndex] ?? range[moved], { min, max }),
          moved,
        );
      }}
      data-testid="clip-range"
    >
      <Slider.Control className="flex h-12 touch-none items-center px-2 select-none">
        <Slider.Track className="h-3 w-full rounded-full bg-surface-3">
          <Slider.Indicator className="rounded-full bg-brand" />
          {ENDS.map((which, index) => (
            <Slider.Thumb
              key={which}
              index={index}
              getAriaLabel={() => t(`clip.${which}`)}
              getAriaValueText={(_formatted, value) => formatClock(value)}
              className="h-8 w-4 rounded-lg border-2 border-ink bg-surface has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
            />
          ))}
        </Slider.Track>
      </Slider.Control>
      <p className="flex justify-between text-xs font-bold text-ink-soft tabular-nums">
        <span>
          {t("clip.start")} <b className="text-ink">{formatClock(range.start)}</b>
        </span>
        <span className="text-sm font-black text-ink" data-testid="clip-length">
          {t("clip.length", { seconds: (range.end - range.start).toFixed(1) })}
        </span>
        <span>
          {t("clip.end")} <b className="text-ink">{formatClock(range.end)}</b>
        </span>
      </p>
    </Slider.Root>
  );
}

function Publish({
  defaultTitle,
  source,
  range,
  onMade,
}: {
  defaultTitle: string;
  source: ClipSource;
  range: ClipRange;
  onMade(clipId: string): void;
}) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const [title, setTitle] = useState(defaultTitle.slice(0, CLIP_TITLE_LENGTH));
  const [adultsOnly, setAdultsOnly] = useState(false);
  const create = useMutation({
    mutationFn: () => clipClient().createClip(clipRequest(source, { title, adultsOnly }, range)),
    onSuccess: ({ clip }) => {
      toast.success(t("clip.created"));
      if (!clip) return;
      storeClip(queryClient, clip);
      onMade(clip.shortId);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (title.trim() && !create.isPending) create.mutate();
      }}
    >
      <TextInput
        label={t("clip.titleLabel")}
        hint={t("clip.titleHint", { max: CLIP_MAX_SECONDS })}
        value={title}
        maxLength={CLIP_TITLE_LENGTH}
        onChange={(event) => setTitle(event.target.value)}
      />
      <CheckRow
        label={t(ADULTS_ONLY.label)}
        hint={t(ADULTS_ONLY.hint)}
        checked={adultsOnly}
        onChange={setAdultsOnly}
      />
      <Button
        type="submit"
        className="self-end"
        icon={<Scissors />}
        loading={create.isPending}
        disabled={!title.trim()}
      >
        {t("clip.publish")}
      </Button>
    </form>
  );
}
