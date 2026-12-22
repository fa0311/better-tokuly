import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { live, type media, toMillis } from "@tokuly/api";
import { CLIP_MAX_SECONDS, clampClipRange, liveKeys } from "@tokuly/core/live";
import { router } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { Play, Scissors } from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { videoClient } from "#/features/video/data";
import { mediaUrl } from "#/lib/config";
import { errorMessage, notThere } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { type ClipRange, ClipRangePicker, WINDOW_SECONDS } from "./clip-range";
import { useStream } from "./data";

const TITLE_MAX = 64;
/** How long the range is before it was touched. */
const FIRST_SECONDS = 30;

/**
 * `/live/clips/new`: cuts a clip of up to a minute out of a stream that is on air (its last
 * minutes) or out of a video (an archive included), and publishes it.
 */
export function ClipEditorScreen({
  streamId,
  videoId,
  at,
}: {
  streamId: string;
  videoId: string;
  /** Where the viewer was, in seconds; 0 when the link did not say. */
  at: number;
}) {
  const { t } = useTranslation("live");
  if (videoId) return <FromVideo videoId={videoId} at={at} />;
  if (streamId) return <FromStream streamId={streamId} at={at} />;
  return (
    <Page testID="clip-editor-empty">
      <EmptyState emoji="✂️" title={t("clip.noSourceTitle")} body={t("clip.noSourceBody")} />
    </Page>
  );
}

function FromVideo({ videoId, at }: { videoId: string; at: number }) {
  const { t } = useTranslation("live");
  const query = useQuery({
    queryKey: liveKeys.archive(videoId),
    queryFn: async () => (await videoClient().getVideo({ videoId })).video ?? null,
    // While the recording is still being made there is nothing to play yet.
    refetchInterval: ({ state }) => (state.data && !state.data.playback ? 8000 : false),
  });
  if (query.isPending) return <Spinner />;
  if (query.isLoadingError && !notThere(query.error))
    return <LoadFailed error={query.error} namespace="live" retry={() => void query.refetch()} />;
  const source = query.data;
  if (!source?.playback)
    return (
      <Page testID="clip-source-gone">
        <EmptyState emoji="🎞️" title={t("clip.sourceGoneTitle")} body={t("clip.sourceGoneBody")} />
      </Page>
    );
  return (
    <VideoEditor
      videoId={videoId}
      title={source.summary?.title ?? ""}
      playback={source.playback}
      at={at}
    />
  );
}

/** The video plays with its own controls; the moment on screen can be marked as either end. */
function VideoEditor({
  videoId,
  title,
  playback,
  at,
}: {
  videoId: string;
  title: string;
  playback: media.VideoInfo;
  at: number;
}) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const duration = playback.durationSeconds;
  const [range, setRange] = useState(() =>
    clampClipRange(at, at + FIRST_SECONDS, duration, "start"),
  );
  const uri = mediaUrl(playback.hlsUrl);
  const player = useVideoPlayer(uri ? { uri, contentType: "hls" } : null, (created) => {
    if (at > 0) created.currentTime = at;
  });

  // Playing the clip stops at its end.
  const [previewing, setPreviewing] = useState(false);
  useEffect(() => {
    if (!previewing) return;
    const timer = setInterval(() => {
      if (player.currentTime < range.end) return;
      player.pause();
      setPreviewing(false);
    }, 100);
    return () => clearInterval(timer);
  }, [previewing, player, range.end]);

  const mark = (which: keyof ClipRange) => {
    const now = player.currentTime;
    setRange(
      clampClipRange(
        which === "start" ? now : range.start,
        which === "end" ? now : range.end,
        duration,
        which,
      ),
    );
  };
  return (
    <Page testID="clip-editor">
      <Picture>
        <VideoView player={player} style={{ flex: 1 }} nativeControls contentFit="contain" />
      </Picture>
      <View className="flex-row flex-wrap gap-2">
        <Button
          testID="clip-mark-start"
          size="sm"
          variant="secondary"
          onPress={() => mark("start")}
        >
          {t("clip.markStart")}
        </Button>
        <Button testID="clip-mark-end" size="sm" variant="secondary" onPress={() => mark("end")}>
          {t("clip.markEnd")}
        </Button>
        <Button
          testID="clip-play"
          size="sm"
          variant="ghost"
          icon={<Play size={16} color={colors.ink} />}
          onPress={() => {
            player.currentTime = range.start;
            player.play();
            setPreviewing(true);
          }}
        >
          {t("clip.preview")}
        </Button>
      </View>
      <ClipRangePicker
        min={0}
        max={duration}
        range={range}
        onChange={setRange}
        onSettled={(next, moved) => {
          setPreviewing(false);
          player.pause();
          player.currentTime = next[moved];
        }}
      />
      <Publish defaultTitle={title} range={range} source={{ videoId }} />
    </Page>
  );
}

function FromStream({ streamId, at }: { streamId: string; at: number }) {
  const { t } = useTranslation("live");
  const stream = useStream(streamId);
  if (stream.isPending) return <Spinner />;
  if (stream.isLoadingError)
    return <LoadFailed error={stream.error} namespace="live" retry={() => void stream.refetch()} />;
  const summary = stream.data?.summary;
  if (!stream.data || !summary)
    return (
      <Page testID="clip-source-gone">
        <EmptyState emoji="📡" title={t("notFound.title")} body={t("notFound.body")} />
      </Page>
    );
  const dvrUrl = stream.data.playback?.dvrGetUrl;
  if (!dvrUrl)
    return (
      <Page testID="clip-no-dvr">
        <EmptyState emoji="📼" title={t("clip.noDvrTitle")} body={t("clip.noDvrBody")} />
      </Page>
    );
  return <StreamEditor summary={summary} dvrUrl={dvrUrl} at={at} />;
}

/** The last minutes of a stream up to the moment the editor opened: the stream going on changes nothing. */
function StreamEditor({
  summary,
  dvrUrl,
  at,
}: {
  summary: live.StreamSummary;
  dvrUrl: string;
  at: number;
}) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const [startedAt] = useState(() =>
    summary.startedAt ? toMillis(summary.startedAt) : Date.now(),
  );
  const [last] = useState(() => Math.max(1, at > 0 ? at : (Date.now() - startedAt) / 1000));
  const first = Math.max(0, last - WINDOW_SECONDS);
  const [range, setRange] = useState<ClipRange>(() => ({
    start: Math.max(first, last - FIRST_SECONDS),
    end: last,
  }));
  /** The stretch in the player: a recording of its own, so it is asked for only when wanted. */
  const [played, setPlayed] = useState(range);
  // Renewed links (the stream is read again while it runs) do not start the player over.
  const [recording] = useState(dvrUrl);
  const from = encodeURIComponent(new Date(startedAt + played.start * 1000).toISOString());
  const length = Math.max(0.1, played.end - played.start).toFixed(1);
  const player = useVideoPlayer(
    { uri: `${mediaUrl(recording)}&start=${from}&duration=${length}` },
    (created) => created.play(),
  );
  return (
    <Page testID="clip-editor">
      <Picture>
        <VideoView player={player} style={{ flex: 1 }} nativeControls contentFit="contain" />
      </Picture>
      <Button
        testID="clip-preview-range"
        size="sm"
        variant="secondary"
        icon={<Play size={16} color={colors.ink} />}
        disabled={played.start === range.start && played.end === range.end}
        onPress={() => setPlayed(range)}
      >
        {t("clip.previewRange")}
      </Button>
      <ClipRangePicker min={first} max={last} range={range} onChange={setRange} />
      <Publish defaultTitle={summary.title} range={range} source={{ streamId: summary.id }} />
    </Page>
  );
}

const Picture = ({ children }: { children: ReactNode }) => (
  <View testID="clip-picture" className="aspect-video overflow-hidden rounded-2xl bg-black">
    {children}
  </View>
);

/** The title, and sending the range to be cut; the clip's page shows how that goes. */
function Publish({
  defaultTitle,
  range,
  source,
}: {
  defaultTitle: string;
  range: ClipRange;
  source: { streamId: string } | { videoId: string };
}) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState(defaultTitle.slice(0, TITLE_MAX));
  const create = useMutation({
    mutationFn: () =>
      asAccount((account) =>
        account.api.service(live.ClipService).createClip({
          ...source,
          title: title.trim(),
          startSeconds: range.start,
          durationSeconds: Math.round((range.end - range.start) * 10) / 10,
        }),
      ),
    onSuccess: (answer) => {
      const clip = answer?.clip;
      if (!clip) return;
      void queryClient.invalidateQueries({ queryKey: liveKeys.clips });
      queryClient.setQueryData(liveKeys.clip(clip.shortId), clip);
      toast.success(t("clip.created"));
      router.replace(`/clip/${clip.shortId}`);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "live" })),
  });
  return (
    <View className="gap-3">
      <TextField
        testID="clip-title"
        label={t("clip.titleLabel")}
        value={title}
        maxLength={TITLE_MAX}
        onChangeText={setTitle}
        hint={t("clip.titleHint", { max: CLIP_MAX_SECONDS })}
      />
      <Button
        testID="clip-publish"
        block
        icon={<Scissors size={18} color={colors["on-brand"]} />}
        loading={create.isPending}
        disabled={!title.trim()}
        onPress={() => create.mutate()}
      >
        {t("clip.publish")}
      </Button>
    </View>
  );
}
