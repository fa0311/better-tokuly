import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { live, type media, toMillis } from "@tokuly/api";
import {
  CLIP_MAX_SECONDS,
  CLIP_TITLE_LENGTH,
  type ClipRange,
  type ClipSource,
  clampClipRange,
  clipRecordingUrl,
  clipRequest,
  firstClipRange,
  liveClipWindow,
  liveQueries,
  moveClipRange,
  storeClip,
} from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { CLIP_FIELD_OF_REASON, clipTitleRule } from "@tokuly/core/live/rules";
import { router } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { Play, Scissors } from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { Button } from "#/components/button";
import { showRefusal, useAppForm } from "#/components/form";
import { useUnsavedGuard } from "#/components/leave-guard";
import { EmptyState, NotRead, notRead, Page } from "#/components/page";
import { asAccount } from "#/features/session/as-account";
import { videoClient } from "#/features/video/data";
import { mediaUrl } from "#/lib/config";
import { useOwnFilm } from "#/lib/film-heard";
import { RECORDED_BUFFER } from "#/lib/playback";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { ClipRangePicker } from "./clip-range";
import { useStream } from "./data";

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
  const query = useQuery(liveQueries.archive(videoClient, videoId));
  if (notRead(query)) return <NotRead query={query} namespace="live" />;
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
  const player = useVideoPlayer(
    // The title is said at the top of the full screen.
    uri ? { uri, contentType: "hls", metadata: { title } } : null,
    (created) => {
      created.bufferOptions = RECORDED_BUFFER;
      if (at > 0) created.currentTime = at;
    },
  );
  useOwnFilm(player, Boolean(uri));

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

  const mark = (which: keyof ClipRange) =>
    setRange(moveClipRange(range, which, player.currentTime, { min: 0, max: duration }));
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
  const summary = stream.data?.summary;
  if (!stream.data || !summary) return <NotRead query={stream} namespace="live" />;
  const dvrUrl = stream.data.playback?.dvrUrl;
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
  const [bounds] = useState(() => liveClipWindow(at > 0 ? at : (Date.now() - startedAt) / 1000));
  const [range, setRange] = useState(() => firstClipRange(bounds, "end"));
  /** The stretch in the player: a recording of its own, so it is asked for only when wanted. */
  const [played, setPlayed] = useState(range);
  // Renewed links (the stream is read again while it runs) do not start the player over.
  const [recording] = useState(dvrUrl);
  const player = useVideoPlayer(
    { uri: clipRecordingUrl(mediaUrl(recording) ?? "", startedAt, played), contentType: "hls" },
    (created) => {
      created.bufferOptions = RECORDED_BUFFER;
      created.play();
    },
  );
  useOwnFilm(player, true);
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
      <ClipRangePicker {...bounds} range={range} onChange={setRange} />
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
  source: ClipSource;
}) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [first] = useState(range);
  const create = useMutation({
    mutationFn: (asked: { title: string; adultsOnly: boolean }) =>
      asAccount((account) =>
        account.api.service(live.ClipService).createClip(clipRequest(source, asked, range)),
      ),
    onSuccess: (answer) => {
      const clip = answer?.clip;
      if (!clip) return;
      storeClip(queryClient, clip);
      say(LIVE_ANSWERS, "clip.created");
      guard.leave(() => router.replace(`/clip/${clip.shortId}`));
    },
  });
  const form = useAppForm({
    defaultValues: { title: defaultTitle.slice(0, CLIP_TITLE_LENGTH), adultsOnly: false },
    onSubmit: async ({ value, formApi }) => {
      try {
        await create.mutateAsync(value);
      } catch (error) {
        showRefusal(formApi, error, CLIP_FIELD_OF_REASON, "live");
      }
    },
  });
  const changed = useStore(form.store, (state) => !state.isDefaultValue);
  const guard = useUnsavedGuard(changed || range.start !== first.start || range.end !== first.end);
  return (
    <View className="gap-3">
      <form.AppField name="title" validators={{ onChange: clipTitleRule }}>
        {(field) => (
          <field.TextField
            namespace="live"
            testID="clip-title"
            label={t("clip.titleLabel")}
            maxLength={CLIP_TITLE_LENGTH}
            hint={t("clip.titleHint", { max: CLIP_MAX_SECONDS })}
          />
        )}
      </form.AppField>
      <form.AppField name="adultsOnly">
        {(field) => (
          <field.Control>
            {(value: boolean, change) => (
              <AdultsOnlySwitch value={value} onChange={change} disabled={create.isPending} />
            )}
          </field.Control>
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton
          testID="clip-publish"
          block
          icon={<Scissors size={18} color={colors["on-brand"]} />}
        >
          {t("clip.publish")}
        </form.SubmitButton>
      </form.AppForm>
    </View>
  );
}
