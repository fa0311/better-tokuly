import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { type media, video } from "@tokuly/api";
import { REFUSED } from "@tokuly/core/actions";
import { shownProblem } from "@tokuly/core/form";
import { beingChecked } from "@tokuly/core/media";
import {
  type DetailsDraft,
  draftFrom,
  draftProblem,
  draftSignature,
  draftToUpdate,
  publishesWhenReady,
  removeVideoEverywhere,
  storeVideo,
  videoKeys,
} from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { DETAILS_FIELD_OF_REASON } from "@tokuly/core/video/rules";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { EyeOff, Play, Rocket, Trash2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { BeingChecked } from "#/components/being-checked";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { showRefusal, useAppForm } from "#/components/form";
import { IconButton } from "#/components/icon-button";
import { KeyboardFormWithBar } from "#/components/keyboard";
import { type UnsavedGuard, useUnsavedGuard } from "#/components/leave-guard";
import { NotRead, Page, Section } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { SteadyText } from "#/components/steady-text";
import { Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { PostsPill } from "#/features/media/posts-pill";
import { asAccount } from "#/features/session/as-account";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useOwnFilm } from "#/lib/film-heard";
import { RECORDED_BUFFER } from "#/lib/playback";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useBeingChecked } from "#/lib/withheld";
import { useVideo, videoClient } from "../data";
import { VideoAnalytics } from "./analytics";
import { DetailsForm } from "./details-form";
import { ProcessingProgress } from "./processing-progress";
import { PublishSheet } from "./publish-sheet";
import { ReplaceFile } from "./replace-file";
import { VideoStateChips } from "./state-chips";
import { SubtitlesTab } from "./subtitles";
import { ThumbnailField } from "./thumbnail-field";
import { useProcessedAsset } from "./use-processed-asset";

const { VideoStatus, ProcessingState } = video;

const EDITOR_TABS = ["details", "subtitles", "analytics"] as const;
export type EditorTab = (typeof EDITOR_TABS)[number];

const sayWhy = (error: unknown) => toast.error(errorMessage(error, { namespace: "video" }));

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

  if (!item?.summary || !item.viewer?.isOwner)
    return (
      <Page testID="video-editor">
        <NotRead query={query} testID="video-editor-failed" namespace="video" />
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
  // What the server holds, in the draft's shape: the form is "changed" while it differs.
  const [saved, setSaved] = useState<DetailsDraft>(() => draftFrom(item));
  const asset = useProcessedAsset(item, videoKey);
  const withheld = useBeingChecked(item.studio?.assetId, Boolean(item.playback));
  const uri = withheld ? undefined : mediaUrl(item.playback?.hlsUrl || item.playback?.mp4Url);
  const player = useVideoPlayer(
    uri ? { uri, ...(item.playback?.hlsUrl ? { contentType: "hls" as const } : {}) } : null,
    (created) => {
      created.bufferOptions = RECORDED_BUFFER;
    },
  );
  useOwnFilm(player, Boolean(uri));

  const store = (updated: video.Video | undefined) => {
    if (!updated) return;
    storeVideo(queryClient, videoKey, updated);
    void queryClient.invalidateQueries({ queryKey: videoKeys.studio });
  };

  /** Saves the details; whether they went through (nothing does once another account is in use). */
  const save = async (next: DetailsDraft): Promise<boolean> => {
    const answer = await asAccount(() =>
      videoClient().updateVideo({ videoId: summary.id, ...draftToUpdate(next) }),
    );
    if (!answer) return false;
    store(answer.video);
    setSaved(next);
    return true;
  };
  const form = useAppForm({
    defaultValues: saved,
    onSubmit: async ({ value, formApi }) => {
      try {
        if (!(await save(value))) return;
        say(VIDEO_ANSWERS, "studio.toast.saved");
        // The form stays: a chapter added next is not called wrong because of this submit.
        if (formApi.state.values === value) formApi.reset(value);
      } catch (error) {
        showRefusal(formApi, error, DETAILS_FIELD_OF_REASON, "video");
      }
    },
  });
  const draft = useStore(form.store, (state) => state.values);
  const dirty = draftSignature(draft) !== draftSignature(saved);
  const guard = useUnsavedGuard(dirty);
  const problem = draftProblem(draft, summary.durationSeconds);
  // Beside the button it is said when the fields say it: once one was left, or a save was tried.
  const problemSaid = useStore(form.store, ({ fieldMeta, submissionAttempts }) =>
    Object.values(fieldMeta).some(
      (meta) =>
        meta !== undefined &&
        shownProblem(meta, { live: false, tried: submissionAttempts > 0 }) !== undefined,
    ),
  );
  const said = problemSaid ? problem : null;

  /** Publishing can change the audience: the form follows, so a later save does not undo it. */
  const storePublished = (updated: video.Video | undefined) => {
    store(updated);
    const visibility = updated?.summary?.visibility;
    if (!visibility) return;
    const circleId = updated?.studio?.circleId ?? "";
    form.setFieldValue("visibility", visibility);
    form.setFieldValue("circleId", circleId);
    setSaved((current) => ({ ...current, visibility, circleId }));
  };

  // The save bar stays on the keyboard; the field being typed in scrolls above it.
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <KeyboardFormWithBar
        testID="video-editor"
        contentContainerClassName="gap-4 px-4 pt-4 pb-12"
        floating={
          <PostsPill kind="videoFile" match={(post) => post.videoFile?.videoId === summary.id} />
        }
        bar={
          tab === "details" &&
          dirty && (
            // Drawn by hand: the bar under the page that says what is not saved, not a thing in a list.
            <View
              testID="editor-save-bar"
              className="flex-row items-center gap-3 border-t border-line bg-bg px-4 py-3"
            >
              <View className="flex-1">
                <SteadyText
                  accessibilityRole={said ? "alert" : undefined}
                  others={[
                    t("studio.editor.unsaved"),
                    t("studio.editor.problem.title"),
                    t("studio.editor.problem.chapters"),
                  ]}
                  className={`text-sm font-bold ${said ? "text-danger" : "text-ink"}`}
                >
                  {said ? t(`studio.editor.problem.${said}`) : t("studio.editor.unsaved")}
                </SteadyText>
              </View>
              <form.AppForm>
                <form.SubmitButton testID="editor-save">{t("actions.save")}</form.SubmitButton>
              </form.AppForm>
            </View>
          )
        }
      >
        <StatusCard
          item={item}
          checking={beingChecked(asset)}
          videoKey={videoKey}
          draft={draft}
          dirty={dirty}
          leave={guard.leave}
          problem={problem}
          saveDraft={() => save(form.state.values)}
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
              form={form}
              durationSeconds={summary.durationSeconds}
              playerTime={item.playback ? () => player.currentTime : undefined}
            />
          </>
        ) : tab === "subtitles" ? (
          <SubtitlesTab videoId={summary.id} />
        ) : (
          <VideoAnalytics videoId={summary.id} durationSeconds={summary.durationSeconds} />
        )}
      </KeyboardFormWithBar>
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

const LEADS = ["published", "publishWhenReady", "scheduled", "failed", "draft"] as const;

/** Where the video stands and the step that comes next: publish, schedule, take back, delete. */
function StatusCard({
  item,
  checking,
  videoKey,
  draft,
  dirty,
  problem,
  saveDraft,
  leave,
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
  leave: UnsavedGuard["leave"];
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
      say(VIDEO_ANSWERS, "studio.toast.unpublished");
    } catch (error) {
      sayWhy(error);
    } finally {
      setUnpublishing(false);
    }
  };

  const remove = () =>
    void confirm({
      title: t("studio.confirmDelete", { title: summary.title || t("studio.overview.untitled") }),
      description: t("studio.confirmDeleteBody"),
      confirmLabel: t("actions.delete"),
      danger: true,
      send: async () => {
        try {
          const answer = await asAccount(() => videoClient().deleteVideo({ videoId: summary.id }));
          if (!answer) return;
          say(VIDEO_ANSWERS, "studio.toast.deleted");
          leave(() => {
            if (router.canGoBack()) router.back();
            else router.replace("/studio");
            // Only now: without the video this screen is another one, and nothing in it goes back.
            removeVideoEverywhere(queryClient, summary.id);
            queryClient.removeQueries({ queryKey: videoKeys.video(videoKey) });
            void queryClient.invalidateQueries({ queryKey: videoKeys.studio });
            void queryClient.invalidateQueries({ queryKey: videoKeys.channels });
          });
        } catch (error) {
          sayWhy(error);
          return REFUSED;
        }
      },
    });

  const lead =
    summary.status === VideoStatus.PUBLISHED
      ? "published"
      : summary.status === VideoStatus.SCHEDULED
        ? publishesWhenReady(summary)
          ? "publishWhenReady"
          : "scheduled"
        : failed
          ? "failed"
          : "draft";

  return (
    <View testID="video-status" className="gap-2 rounded-card bg-surface p-4">
      {/* The bin keeps its place, however many lines the buttons under it take. */}
      <View className="flex-row items-start gap-2">
        <View className="min-h-10 flex-1 justify-center">
          <VideoStateChips summary={summary} checking={checking} />
        </View>
        <IconButton
          testID="editor-delete"
          label={t("studio.deleteVideo")}
          icon={<Trash2 size={20} color={colors["word-danger"]} />}
          onPress={remove}
        />
      </View>
      {/* Some take a line more: published or taken back, what is under it stays. */}
      <SteadyText
        others={LEADS.map((key) => t(`studio.status.${key}`))}
        className="text-sm leading-5 text-ink-soft"
      >
        {t(`studio.status.${lead}`)}
      </SteadyText>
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
