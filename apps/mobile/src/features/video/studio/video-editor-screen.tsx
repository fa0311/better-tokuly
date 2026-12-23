import { useQueryClient } from "@tanstack/react-query";
import { common, fromDate, isNotFound, type media, toMillis, video } from "@tokuly/api";
import { beingChecked } from "@tokuly/core/media";
import { combine, timeOf, ymd } from "@tokuly/core/plans";
import {
  type DetailsDraft,
  draftFrom,
  draftProblem,
  draftSignature,
  draftToUpdate,
  offeredVisibilities,
  patchVideoEverywhere,
  removeVideoEverywhere,
  VIDEO_VISIBILITIES,
  videoKeys,
} from "@tokuly/core/video";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { CalendarClock, Eye, EyeOff, Play, Rocket, Trash2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BeingChecked } from "#/components/being-checked";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { SelectField } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { KeyboardAvoidingView, KeyboardAwareScrollView } from "#/components/keyboard";
import { EmptyState, LoadFailed, Page, Row, Section, Spinner } from "#/components/page";
import { PickerSheet } from "#/components/picker-sheet";
import { Sheet } from "#/components/sheet";
import { Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { PostsPill } from "#/features/media/posts-pill";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { useBeingChecked, useWatchedAsset } from "#/lib/withheld";
import { CircleField, LockedNote } from "../audience";
import { useVideo, videoClient } from "../data";
import { VideoAnalytics } from "./analytics";
import { DetailsForm } from "./details-form";
import { ProcessingProgress } from "./processing-progress";
import { ReplaceFile } from "./replace-file";
import { VideoStateChips } from "./state-chips";
import { SubtitlesTab } from "./subtitles";
import { ThumbnailField } from "./thumbnail-field";

const { VideoStatus, ProcessingState } = video;
const DEFAULT_TIME_ZONE = "Asia/Tokyo";

const EDITOR_TABS = ["details", "subtitles", "analytics"] as const;
export type EditorTab = (typeof EDITOR_TABS)[number];

const say = (error: unknown) => toast.error(errorMessage(error, { namespace: "video" }));

/**
 * `/studio/videos/<id>`: one video of the creator, as the web's editor. The
 * card at the top always says where the video stands (still processing, a
 * draft, scheduled, published) and offers the next step; the details and
 * the subtitles and the numbers are tabs under the preview and the thumbnail.
 */
export function VideoEditorScreen() {
  const { videoId, tab } = useLocalSearchParams<{ videoId: string; tab?: string }>();
  const { t } = useTranslation("video");
  const navigation = useNavigation();
  const query = useVideo(videoId);
  const item = query.data;
  const title = item?.summary?.title || t("studio.editor.pageTitle");

  useEffect(() => {
    navigation.setOptions({ title });
  }, [navigation, title]);

  if (query.isPending)
    return (
      <Page testID="video-editor">
        <Spinner />
      </Page>
    );
  if (!item?.summary || !item.viewer?.isOwner)
    return (
      <Page testID="video-editor">
        {query.error && !isNotFound(query.error) ? (
          <LoadFailed
            testID="video-editor-failed"
            error={query.error}
            retry={() => void query.refetch()}
            namespace="video"
          />
        ) : (
          <View testID="video-editor-missing">
            <EmptyState
              emoji="🫥"
              title={t("studio.editor.notFound")}
              body={t("studio.editor.notFoundBody")}
            />
          </View>
        )}
      </Page>
    );
  return (
    <Editor
      key={item.summary.id}
      item={item}
      videoKey={videoId}
      initialTab={EDITOR_TABS.find((value) => value === tab) ?? "details"}
    />
  );
}

/** The upload while it is processed, live; the video, which follows it a moment later, is read again then. */
function useProcessedAsset(item: video.Video, videoKey: string): media.Asset | undefined {
  const queryClient = useQueryClient();
  const processing = item.summary?.processing === ProcessingState.PROCESSING;
  return useWatchedAsset(
    processing ? item.studio?.assetId || undefined : undefined,
    async (signal) => {
      const queryKey = videoKeys.video(videoKey);
      for (let attempt = 0; attempt < 5 && !signal.aborted; attempt++) {
        await queryClient.invalidateQueries({ queryKey });
        const current = queryClient.getQueryData<video.Video>(queryKey);
        if (current?.summary?.processing !== ProcessingState.PROCESSING) return;
        await new Promise((resolve) => setTimeout(resolve, 1500 * 1.5 ** attempt));
      }
    },
  );
}

function Editor({
  item,
  videoKey,
  initialTab,
}: {
  item: video.Video;
  videoKey: string;
  initialTab: EditorTab;
}) {
  const { t } = useTranslation("video");
  const queryClient = useQueryClient();
  const summary = item.summary as video.VideoSummary;
  const [tab, setTab] = useState<EditorTab>(initialTab);
  const [draft, setDraft] = useState<DetailsDraft>(() => draftFrom(item));
  // What the server holds, in the draft's shape: the form is "changed" while it differs.
  const [saved, setSaved] = useState<DetailsDraft>(() => draftFrom(item));
  const [saving, setSaving] = useState(false);
  const dirty = draftSignature(draft) !== draftSignature(saved);
  const problem = draftProblem(draft, summary.durationSeconds);

  const asset = useProcessedAsset(item, videoKey);
  const withheld = useBeingChecked(item.studio?.assetId, Boolean(item.playback));
  const uri = withheld ? undefined : mediaUrl(item.playback?.hlsUrl || item.playback?.mp4Url);
  const player = useVideoPlayer(
    uri ? { uri, ...(item.playback?.hlsUrl ? { contentType: "hls" as const } : {}) } : null,
  );

  const store = (updated: video.Video | undefined) => {
    if (!updated) return;
    queryClient.setQueryData(videoKeys.video(videoKey), updated);
    const next = updated.summary;
    if (next) patchVideoEverywhere(queryClient, next.id, () => next);
    void queryClient.invalidateQueries({ queryKey: videoKeys.studio });
  };

  /** Saves what the form holds; resolves to whether it went through. */
  const save = async (next: DetailsDraft): Promise<boolean> => {
    setSaving(true);
    try {
      const answer = await asAccount(() =>
        videoClient().updateVideo({ videoId: summary.id, ...draftToUpdate(next) }),
      );
      if (!answer) return false;
      store(answer.video);
      setSaved(next);
      return true;
    } catch (error) {
      say(error);
      return false;
    } finally {
      setSaving(false);
    }
  };

  /** Publishing can change the audience: the form follows, so a later save does not undo it. */
  const storePublished = (updated: video.Video | undefined) => {
    store(updated);
    const visibility = updated?.summary?.visibility;
    if (!visibility) return;
    const circleId = updated?.studio?.circleId ?? "";
    setDraft((current) => ({ ...current, visibility, circleId }));
    setSaved((current) => ({ ...current, visibility, circleId }));
  };

  // The save bar stays on the keyboard; the field being typed in scrolls above it.
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <KeyboardAvoidingView className="flex-1">
        <View className="flex-1">
          <KeyboardAwareScrollView
            testID="video-editor"
            contentContainerClassName="gap-4 px-4 pt-4 pb-12"
          >
            <StatusCard
              item={item}
              checking={beingChecked(asset)}
              videoKey={videoKey}
              draft={draft}
              dirty={dirty}
              problem={problem}
              saveDraft={() => save(draft)}
              onStored={storePublished}
            />
            {item.playback && withheld ? (
              <View className="aspect-video w-full overflow-hidden rounded-card">
                <BeingChecked wide />
              </View>
            ) : item.playback ? (
              <View className="aspect-video w-full overflow-hidden rounded-card bg-black">
                <VideoView
                  testID="editor-player"
                  player={player}
                  style={{ width: "100%", height: "100%" }}
                  nativeControls
                  contentFit="contain"
                />
              </View>
            ) : (
              <ProcessingCard item={item} asset={asset} />
            )}
            <Tabs<EditorTab>
              testID="editor-tab"
              value={tab}
              onChange={setTab}
              items={[
                { value: "details", label: t("studio.editor.tabs.details") },
                { value: "subtitles", label: t("studio.editor.tabs.subtitles") },
                { value: "analytics", label: t("studio.editor.tabs.analytics") },
              ]}
            />
            {tab === "details" ? (
              <>
                <Section title={t("studio.thumbnail.title")} lead={t("studio.thumbnail.lead")}>
                  <View className="p-4">
                    <ThumbnailField video={item} videoKey={videoKey} />
                  </View>
                </Section>
                {item.studio?.replaceable ? (
                  <Section title={t("studio.replace.title")} lead={t("studio.replace.lead")}>
                    <View className="p-4">
                      <ReplaceFile item={item} onStored={store} />
                    </View>
                  </Section>
                ) : null}
                <DetailsForm
                  draft={draft}
                  onChange={setDraft}
                  durationSeconds={summary.durationSeconds}
                  playerTime={item.playback ? () => player.currentTime : undefined}
                />
              </>
            ) : tab === "subtitles" ? (
              <SubtitlesTab videoId={summary.id} />
            ) : (
              <VideoAnalytics videoId={summary.id} durationSeconds={summary.durationSeconds} />
            )}
          </KeyboardAwareScrollView>
          <PostsPill kind="videoFile" match={(post) => post.videoFile?.videoId === summary.id} />
        </View>
        {tab === "details" && dirty && (
          <View
            testID="editor-save-bar"
            className="flex-row items-center gap-3 border-t border-line bg-bg px-4 py-3"
          >
            <Text
              accessibilityRole={problem ? "alert" : undefined}
              className={`flex-1 text-sm font-bold ${problem ? "text-danger" : "text-ink"}`}
            >
              {problem ? t(`studio.editor.problem.${problem}`) : t("studio.editor.unsaved")}
            </Text>
            <Button
              testID="editor-save"
              disabled={problem !== null}
              loading={saving}
              onPress={() =>
                void save(draft).then((ok) => ok && toast.success(t("studio.toast.saved")))
              }
            >
              {t("actions.save")}
            </Button>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** While the upload is being processed: how far it is, live, and what happens next. */
function ProcessingCard({ item, asset }: { item: video.Video; asset: media.Asset | undefined }) {
  const { t } = useTranslation("video");
  const failed = item.summary?.processing === ProcessingState.FAILED;
  return (
    <View testID="processing-card" className="gap-1 rounded-card bg-surface p-4">
      <Text className="text-3xl">{failed ? "😢" : "⏳"}</Text>
      {failed ? (
        <>
          <Text className="font-black text-ink">{t("studio.processing.failedTitle")}</Text>
          <Text className="text-sm leading-5 text-ink-soft">
            {t(`studio.processing.reasons.${item.studio?.processingError || "PROCESSING_FAILED"}`, {
              defaultValue: t("studio.processing.reasons.PROCESSING_FAILED"),
            })}
          </Text>
        </>
      ) : (
        <ProcessingProgress
          title={t("studio.processing.title")}
          lead={t("studio.processing.lead")}
          progress={asset?.progress ?? 0}
          checking={beingChecked(asset)}
        />
      )}
    </View>
  );
}

/** Where the video stands and the step that comes next: publish, schedule, take back, delete. */
function StatusCard({
  item,
  checking,
  videoKey,
  draft,
  dirty,
  problem,
  saveDraft,
  onStored,
}: {
  item: video.Video;
  /** The upload is made and only being checked. */
  checking: boolean;
  videoKey: string;
  draft: DetailsDraft;
  dirty: boolean;
  problem: string | null;
  saveDraft(): Promise<boolean>;
  onStored(updated: video.Video | undefined): void;
}) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const summary = item.summary as video.VideoSummary;
  const [publishing, setPublishing] = useState(false);
  const [unpublishing, setUnpublishing] = useState(false);
  const failed = summary.processing === ProcessingState.FAILED;

  const unpublish = async () => {
    setUnpublishing(true);
    try {
      const answer = await asAccount(() => videoClient().unpublishVideo({ videoId: summary.id }));
      if (!answer) return;
      onStored(answer.video);
      toast.success(t("studio.toast.unpublished"));
    } catch (error) {
      say(error);
    } finally {
      setUnpublishing(false);
    }
  };

  const remove = () =>
    void confirm({
      title: t("studio.confirmDelete", { title: summary.title }),
      description: t("studio.confirmDeleteBody"),
      confirmLabel: t("actions.delete"),
      danger: true,
      onConfirm: async () => {
        try {
          const answer = await asAccount(() => videoClient().deleteVideo({ videoId: summary.id }));
          if (!answer) return;
          toast.success(t("studio.toast.deleted"));
          if (router.canGoBack()) router.back();
          else router.replace("/studio");
          removeVideoEverywhere(queryClient, summary.id);
          queryClient.removeQueries({ queryKey: videoKeys.video(videoKey) });
          void queryClient.invalidateQueries({ queryKey: videoKeys.studio });
          void queryClient.invalidateQueries({ queryKey: videoKeys.channels });
        } catch (error) {
          say(error);
        }
      },
    });

  const lead =
    summary.status === VideoStatus.PUBLISHED
      ? t("studio.status.published")
      : summary.status === VideoStatus.SCHEDULED
        ? summary.processing === ProcessingState.PROCESSING && !summary.scheduledAt
          ? t("studio.status.publishWhenReady")
          : t("studio.status.scheduled")
        : failed
          ? t("studio.status.failed")
          : t("studio.status.draft");

  return (
    <View testID="video-status" className="gap-2 rounded-card bg-surface p-4">
      <VideoStateChips summary={summary} checking={checking} />
      <Text className="text-sm leading-5 text-ink-soft">{lead}</Text>
      <View className="flex-row flex-wrap items-center gap-2">
        {summary.status === VideoStatus.DRAFT ? (
          <Button
            testID="editor-publish"
            size="sm"
            icon={<Rocket size={16} color={colors["on-brand"]} />}
            disabled={failed}
            onPress={() => setPublishing(true)}
          >
            {t("studio.publish.action")}
          </Button>
        ) : (
          <>
            {summary.status === VideoStatus.SCHEDULED && (
              <Button
                testID="editor-publish"
                size="sm"
                icon={<Rocket size={16} color={colors["on-brand"]} />}
                onPress={() => setPublishing(true)}
              >
                {t("studio.publish.change")}
              </Button>
            )}
            <Button
              testID="editor-unpublish"
              size="sm"
              variant="secondary"
              icon={<EyeOff size={16} color={colors.ink} />}
              loading={unpublishing}
              onPress={() => void unpublish()}
            >
              {summary.status === VideoStatus.SCHEDULED
                ? t("studio.publish.cancelSchedule")
                : t("studio.publish.unpublish")}
            </Button>
          </>
        )}
        <Button
          testID="editor-watch"
          size="sm"
          variant="secondary"
          icon={<Play size={16} color={colors.ink} />}
          onPress={() =>
            router.push({ pathname: "/watch/[videoId]", params: { videoId: summary.shortId } })
          }
        >
          {t("studio.videos.watch")}
        </Button>
        <View className="flex-1" />
        <IconButton
          testID="editor-delete"
          label={t("studio.deleteVideo")}
          icon={<Trash2 size={20} color={colors.danger} />}
          onPress={remove}
        />
      </View>
      {publishing && (
        <PublishSheet
          summary={summary}
          visibility={draft.visibility}
          circleId={draft.circleId}
          blocked={dirty && problem !== null}
          // What was typed goes with the video: unsaved details are saved before it is published.
          beforePublish={dirty ? saveDraft : undefined}
          onPublished={onStored}
          onClose={() => setPublishing(false)}
        />
      )}
    </View>
  );
}

/** Publishing: for whom, and when (now, or at a time the creator picks). */
function PublishSheet({
  summary,
  visibility,
  circleId,
  blocked,
  beforePublish,
  onPublished,
  onClose,
}: {
  summary: video.VideoSummary;
  /** The audience chosen in the details form. */
  visibility: common.Visibility;
  /** Its circle, for CIRCLE. */
  circleId: string;
  /** The details have a problem that must be fixed first. */
  blocked: boolean;
  beforePublish?(): Promise<boolean>;
  onPublished(updated: video.Video | undefined): void;
  onClose(): void;
}) {
  const { t } = useTranslation(["video", "common"]);
  const { colors } = useTheme();
  const me = useMe();
  const zone = me?.timeZone || DEFAULT_TIME_ZONE;
  // Under 16 nothing open to everyone is offered (what a video has stays).
  const limited = me?.publicPostingLimited ?? false;
  // "Publish" on a video that is still private means: show it to people.
  const [audience, setAudience] = useState<common.Visibility | null>(null);
  const shown = limited ? common.Visibility.FOLLOWERS : common.Visibility.PUBLIC;
  const chosen = audience ?? (visibility === common.Visibility.PRIVATE ? shown : visibility);
  const [circle, setCircle] = useState(circleId);
  const [when, setWhen] = useState<"now" | "later">(summary.scheduledAt ? "later" : "now");
  const [at, setAt] = useState(() =>
    summary.scheduledAt
      ? new Date(toMillis(summary.scheduledAt))
      : new Date(Math.ceil((Date.now() + 3_600_000) / 300_000) * 300_000),
  );
  const [picking, setPicking] = useState<"date" | "time" | null>(null);
  const [busy, setBusy] = useState(false);
  const map = useOnTheMap();
  const validTime = when === "now" || at.getTime() > Date.now();
  const day = ymd(at, zone);
  const time = timeOf(at, zone);

  const publish = async () => {
    const owner = currentAccount();
    setBusy(true);
    try {
      if (beforePublish && !(await beforePublish())) return;
      const answer = await asAccount(
        () =>
          videoClient().publishVideo({
            videoId: summary.id,
            visibility: chosen,
            circleId: chosen === common.Visibility.CIRCLE ? circle : "",
            publishAt: when === "later" ? fromDate(at) : undefined,
            onMap: map.onMap && when === "now",
          }),
        owner,
      );
      if (!answer) return;
      onPublished(answer.video);
      onClose();
      const status = answer.video?.summary?.status;
      toast.success(
        status === VideoStatus.PUBLISHED
          ? t("studio.toast.published")
          : when === "later"
            ? t("studio.toast.scheduled")
            : t("studio.toast.publishWhenReady"),
      );
    } catch (error) {
      say(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet visible onClose={onClose} testID="publish-sheet">
      <View className="gap-3 px-4 pb-4">
        <Text accessibilityRole="header" className="text-lg font-black text-ink">
          {t("studio.publish.title")}
        </Text>
        <Text className="text-sm text-ink-soft">
          {summary.processing === ProcessingState.PROCESSING
            ? t("studio.publish.leadProcessing")
            : t("studio.publish.lead")}
        </Text>
        <Section>
          <SelectField
            testID="publish-audience"
            label={t("studio.editor.audience")}
            value={String(chosen)}
            onChange={(value) => setAudience(Number(value) as common.Visibility)}
            options={offeredVisibilities(
              VIDEO_VISIBILITIES,
              (option) => option.value,
              limited,
              chosen,
            ).map((option) => ({
              value: String(option.value),
              label: t(`visibility.${option.key}`),
              hint: t(`visibility.${option.key}Hint`),
            }))}
          />
          {chosen === common.Visibility.CIRCLE && (
            <CircleField value={circle} onChange={setCircle} />
          )}
          <LockedNote text={t("visibility.lockedNote")} />
        </Section>
        <Tabs<"now" | "later">
          testID="publish-when"
          value={when}
          onChange={setWhen}
          items={[
            { value: "now", label: t("studio.publish.whenNow") },
            { value: "later", label: t("studio.publish.whenLater") },
          ]}
        />
        {when === "later" && (
          <Section lead={t("studio.publish.atHint")}>
            <Row
              testID="publish-date"
              label={t("studio.publish.at")}
              hint={day}
              onPress={() => setPicking("date")}
            />
            <Row testID="publish-time" label={time} onPress={() => setPicking("time")} />
            {!validTime && (
              <Text accessibilityRole="alert" className="px-4 py-2 text-sm text-danger">
                {t("studio.publish.atInvalid")}
              </Text>
            )}
          </Section>
        )}
        {blocked && (
          <Text accessibilityRole="alert" className="text-sm text-danger">
            {t("studio.publish.fixFirst")}
          </Text>
        )}
        <OnTheMapSwitch place={map} idle={when === "later"} disabled={busy} />
        <View className="flex-row justify-end gap-2">
          <Button variant="ghost" onPress={onClose}>
            {t("actions.cancel")}
          </Button>
          <Button
            testID="publish-confirm"
            icon={
              when === "later" ? (
                <CalendarClock size={16} color={colors["on-brand"]} />
              ) : (
                <Eye size={16} color={colors["on-brand"]} />
              )
            }
            disabled={!validTime || blocked}
            loading={busy}
            onPress={() => void publish()}
          >
            {when === "later" ? t("studio.publish.schedule") : t("studio.publish.now")}
          </Button>
        </View>
      </View>
      <PickerSheet
        testID="publish"
        visible={picking !== null}
        title={t("studio.publish.at")}
        value={at}
        zone={zone}
        mode={picking === "time" ? "time" : "date"}
        minimumDate={new Date()}
        confirmLabel={t("common:actions.ok")}
        onSelect={(picked) => {
          const next =
            picking === "time"
              ? combine(day, timeOf(picked, zone), zone)
              : combine(ymd(picked, zone), time, zone);
          if (next) setAt(next);
        }}
        onClose={() => setPicking(null)}
      />
    </Sheet>
  );
}
