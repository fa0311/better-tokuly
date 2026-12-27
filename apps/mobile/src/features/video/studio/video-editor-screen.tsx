import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { common, fromDate, isNotFound, type media, toMillis, video } from "@tokuly/api";
import { shownProblem } from "@tokuly/core/form";
import { beingChecked } from "@tokuly/core/media";
import { combine, timeOf, ymd } from "@tokuly/core/plans";
import {
  type DetailsDraft,
  draftFrom,
  draftProblem,
  draftSignature,
  draftToUpdate,
  publishesWhenReady,
  removeVideoEverywhere,
  storeVideo,
  VIDEO_VISIBILITIES,
  videoKeys,
} from "@tokuly/core/video";
import { DETAILS_FIELD_OF_REASON, PUBLISH_FIELD_OF_REASON } from "@tokuly/core/video/rules";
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
import { showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { SelectField } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { KeyboardAvoidingView, KeyboardAwareScrollView } from "#/components/keyboard";
import { EmptyState, LoadFailed, Page, Row, Section, Spinner } from "#/components/page";
import { PickerSheet } from "#/components/picker-sheet";
import { Sheet } from "#/components/sheet";
import { SteadyText } from "#/components/steady-text";
import { Tabs } from "#/components/tabs";
import { FormError } from "#/components/text-field";
import { toast } from "#/components/toast";
import { PostsPill } from "#/features/media/posts-pill";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { RECORDED_BUFFER } from "#/lib/playback";
import { useTheme } from "#/lib/theme";
import { useBeingChecked } from "#/lib/withheld";
import { CircleField, LockedNote } from "../audience";
import { useVideo, videoClient } from "../data";
import { VideoAnalytics } from "./analytics";
import { DetailsForm } from "./details-form";
import { ProcessingProgress } from "./processing-progress";
import { ReplaceFile } from "./replace-file";
import { VideoStateChips } from "./state-chips";
import { SubtitlesTab } from "./subtitles";
import { ThumbnailField } from "./thumbnail-field";
import { useProcessedAsset } from "./use-processed-asset";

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
        toast.success(t("studio.toast.saved"));
        // The form stays: a chapter added next is not called wrong because of this submit.
        if (formApi.state.values === value) formApi.reset(value);
      } catch (error) {
        showRefusal(formApi, error, DETAILS_FIELD_OF_REASON, "video");
      }
    },
  });
  const draft = useStore(form.store, (state) => state.values);
  const dirty = draftSignature(draft) !== draftSignature(saved);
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
          </KeyboardAwareScrollView>
          <PostsPill kind="videoFile" match={(post) => post.videoFile?.videoId === summary.id} />
        </View>
        {tab === "details" && dirty && (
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
      title: t("studio.confirmDelete", { title: summary.title || t("studio.overview.untitled") }),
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
        ? publishesWhenReady(summary)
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
  const [picking, setPicking] = useState<"date" | "time" | null>(null);
  const map = useOnTheMap();
  const form = useAppForm({
    defaultValues: {
      // "Publish" on a video that is still private means: show it to people.
      visibility: visibility === common.Visibility.PRIVATE ? common.Visibility.PUBLIC : visibility,
      circleId,
      when: (summary.scheduledAt && !publishesWhenReady(summary) ? "later" : "now") as
        | "now"
        | "later",
      at: summary.scheduledAt
        ? new Date(toMillis(summary.scheduledAt))
        : new Date(Math.ceil((Date.now() + 3_600_000) / 300_000) * 300_000),
    },
    onSubmit: async ({ value, formApi }) => {
      const owner = currentAccount();
      const later = value.when === "later";
      try {
        if (beforePublish && !(await beforePublish())) return;
        const answer = await asAccount(
          () =>
            videoClient().publishVideo({
              videoId: summary.id,
              visibility: value.visibility,
              circleId: value.visibility === common.Visibility.CIRCLE ? value.circleId : "",
              publishAt: later ? fromDate(value.at) : undefined,
              onMap: map.onMap && !later,
            }),
          owner,
        );
        if (!answer) return;
        onPublished(answer.video);
        onClose();
        toast.success(
          answer.video?.summary?.status === VideoStatus.PUBLISHED
            ? t("studio.toast.published")
            : later
              ? t("studio.toast.scheduled")
              : t("studio.toast.publishWhenReady"),
        );
      } catch (error) {
        showRefusal(formApi, error, PUBLISH_FIELD_OF_REASON, "video");
      }
    },
  });
  const { visibility: chosen, when } = useStore(form.store, (state) => state.values);
  const { submitting } = useSubmitting(form);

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
            onChange={(value) => form.setFieldValue("visibility", Number(value))}
            options={VIDEO_VISIBILITIES.map((option) => ({
              value: String(option.value),
              label: t(`visibility.${option.key}`),
              hint: t(`visibility.${option.key}Hint`),
            }))}
          />
          {chosen === common.Visibility.CIRCLE && (
            <form.AppField name="circleId">
              {(field) => (
                <field.Control>
                  {(circle: string, change) => <CircleField value={circle} onChange={change} />}
                </field.Control>
              )}
            </form.AppField>
          )}
          <LockedNote text={t("visibility.lockedNote")} />
        </Section>
        <Tabs<"now" | "later">
          testID="publish-when"
          value={when}
          onChange={(next) => form.setFieldValue("when", next)}
          items={[
            { value: "now", label: t("studio.publish.whenNow") },
            { value: "later", label: t("studio.publish.whenLater") },
          ]}
        />
        {when === "later" && (
          <form.AppField
            name="at"
            validators={{
              onChange: ({ value }) =>
                value.getTime() > Date.now() ? undefined : t("studio.publish.atInvalid"),
            }}
          >
            {(field) => {
              const at = field.state.value;
              const day = ymd(at, zone);
              const time = timeOf(at, zone);
              return (
                <>
                  <Section lead={t("studio.publish.atHint")}>
                    <Row
                      testID="publish-date"
                      label={t("studio.publish.at")}
                      hint={day}
                      onPress={() => setPicking("date")}
                    />
                    <Row testID="publish-time" label={time} onPress={() => setPicking("time")} />
                  </Section>
                  <field.Errors live namespace="video" />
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
                      if (next) field.handleChange(next);
                    }}
                    onClose={() => setPicking(null)}
                  />
                </>
              );
            }}
          </form.AppField>
        )}
        <OnTheMapSwitch place={map} idle={when === "later"} disabled={submitting} />
        <FormError>{blocked ? t("studio.publish.fixFirst") : undefined}</FormError>
        <View className="flex-row justify-end gap-2">
          <Button variant="ghost" onPress={onClose}>
            {t("actions.cancel")}
          </Button>
          <form.AppForm>
            <form.SubmitButton
              testID="publish-confirm"
              icon={
                when === "later" ? (
                  <CalendarClock size={16} color={colors["on-brand"]} />
                ) : (
                  <Eye size={16} color={colors["on-brand"]} />
                )
              }
              disabled={blocked}
            >
              {when === "later" ? t("studio.publish.schedule") : t("studio.publish.now")}
            </form.SubmitButton>
          </form.AppForm>
        </View>
      </View>
    </Sheet>
  );
}
