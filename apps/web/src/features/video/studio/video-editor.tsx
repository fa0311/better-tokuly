import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { common, fromDate, isNotFound, type media, toMillis, video } from "@tokuly/api";
import { shownProblem } from "@tokuly/core/form";
import { beingChecked } from "@tokuly/core/media";
import {
  type DetailsDraft,
  draftFrom,
  draftProblem,
  draftSignature,
  draftToUpdate,
  publishesWhenReady,
} from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { DETAILS_FIELD_OF_REASON, PUBLISH_FIELD_OF_REASON } from "@tokuly/core/video/rules";
import { CalendarClock, Eye, EyeOff, Play, Rocket, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { BeingChecked } from "#/components/being-checked";
import { type LeaveGuard, useLeaveGuard } from "#/components/leave-guard";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { FormError, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { LoadFailed } from "#/components/ui/load-failed";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { SteadyText } from "#/components/ui/steady-text";
import { Tabs } from "#/components/ui/tabs";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useBeingChecked } from "#/lib/withheld";
import {
  playbackAgain,
  removeVideoEverywhere,
  storeVideo,
  useVideo,
  videoClient,
  videoKeys,
} from "../api";
import { toLocalInput } from "../format";
import type { ReadAgain } from "../player/engine";
import { type PlayerHandle, VideoPlayer } from "../player/player";
import { type RangeDays, RangePicker, VideoAnalytics } from "./analytics";
import { AudienceFields } from "./audience-fields";
import { DetailsForm } from "./details-form";
import { ReplaceFile } from "./replace-file";
import { FormSection, ProcessingProgress, VideoStateChips } from "./shared";
import { SubtitlesTab } from "./subtitles";
import { ThumbnailField } from "./thumbnail-field";
import { useProcessing } from "./use-processing";
import type { EditorTab } from "./video-editor-search";

const { VideoStatus, ProcessingState } = video;

/**
 * `/studio/videos/<id>`: one video of the creator. The details, subtitles
 * and analytics are tabs; the card at the top always says where the video
 * stands — still processing, a draft, scheduled, published — and offers the
 * next step.
 */
export function VideoEditorScreen({
  videoId,
  tab,
  onTabChange,
}: {
  videoId: string;
  tab: EditorTab;
  onTabChange(tab: EditorTab): void;
}) {
  const { t } = useTranslation("video");
  const query = useVideo(videoId);
  const item = query.data;

  if (query.isPending) {
    return (
      <Page title={t("studio.editor.pageTitle")} back="/studio/videos" wide>
        <Skeleton className="h-40 rounded-card" />
        <Skeleton className="mt-4 h-96 rounded-card" />
      </Page>
    );
  }
  if (!item?.summary || !item.viewer?.isOwner) {
    return (
      <Page title={t("studio.editor.pageTitle")} back="/studio/videos" wide>
        {query.error && !isNotFound(query.error) ? (
          <LoadFailed error={query.error} retry={() => void query.refetch()} namespace="video" />
        ) : (
          <EmptyState
            emoji="🫥"
            title={t("studio.editor.notFound")}
            body={t("studio.editor.notFoundBody")}
          />
        )}
      </Page>
    );
  }
  return (
    <Editor
      key={item.summary.id}
      item={item}
      videoKey={videoId}
      readAgain={playbackAgain(query)}
      tab={tab}
      onTabChange={onTabChange}
    />
  );
}

function Editor({
  item,
  videoKey,
  readAgain,
  tab,
  onTabChange,
}: {
  item: video.Video;
  videoKey: string;
  readAgain: ReadAgain;
  tab: EditorTab;
  onTabChange(tab: EditorTab): void;
}) {
  const { t } = useTranslation("video");
  const queryClient = useQueryClient();
  const player = useRef<PlayerHandle>(null);
  const summary = item.summary as video.VideoSummary;
  const asset = useProcessing(item, videoKey);
  const checking = useBeingChecked(item.studio?.assetId, Boolean(item.playback));
  // What the server holds, in the draft's shape: the form is "changed" while it differs.
  const [saved, setSaved] = useState<DetailsDraft>(() => draftFrom(item));
  const save = async (next: DetailsDraft) => {
    const response = await videoClient().updateVideo({
      videoId: summary.id,
      ...draftToUpdate(next),
    });
    store(response.video);
    setSaved(next);
  };
  const form = useAppForm({
    defaultValues: saved,
    onSubmit: async ({ value, formApi }) => {
      try {
        await save(value);
        say(VIDEO_ANSWERS, "studio.toast.saved");
        // The form stays: a chapter added next is not called wrong because of this submit.
        if (formApi.state.values === value) formApi.reset(value);
      } catch (error) {
        showRefusal(formApi, error, DETAILS_FIELD_OF_REASON, "video");
      }
    },
  });
  const draft = useStore(form.store, (state) => state.values);
  const [days, setDays] = useState<RangeDays>(28);
  const dirty = draftSignature(draft) !== draftSignature(saved);
  const guard = useLeaveGuard(dirty);
  const problem = draftProblem(draft, summary.durationSeconds);
  // Beside the button it is said when the fields say it: once one was left, or a save was tried.
  const problemSaid = useStore(form.store, ({ fieldMeta, submissionAttempts }) =>
    Object.values(fieldMeta).some(
      (meta) =>
        meta !== undefined &&
        shownProblem(meta, { live: false, tried: submissionAttempts > 0 }) !== undefined,
    ),
  );

  const store = (updated: video.Video | undefined) => {
    if (!updated) return;
    storeVideo(queryClient, videoKey, updated);
    void queryClient.invalidateQueries({ queryKey: videoKeys.studio });
  };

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

  return (
    <Page title={summary.title || t("studio.editor.pageTitle")} back="/studio/videos" wide>
      {guard.question}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <aside className="flex flex-col gap-4 lg:col-start-2 lg:row-start-1">
          <StatusCard
            item={item}
            checking={beingChecked(asset)}
            videoKey={videoKey}
            draft={draft}
            dirty={dirty}
            problem={problem}
            saveDraft={() => save(form.state.values)}
            onStored={storePublished}
            leave={guard.leave}
          />
          {item.playback && checking ? (
            <div className="sticker relative aspect-video overflow-hidden rounded-card">
              <BeingChecked />
            </div>
          ) : item.playback ? (
            <VideoPlayer
              // A replaced file is a new source.
              key={item.replacedAt ? toMillis(item.replacedAt) : 0}
              ref={player}
              source={item.playback}
              readAgain={readAgain}
              chapters={item.chapters}
              subtitles={item.subtitles}
              className="sticker rounded-card"
            />
          ) : (
            <ProcessingCard item={item} asset={asset} />
          )}
          <FormSection title={t("studio.thumbnail.title")} lead={t("studio.thumbnail.lead")}>
            <ThumbnailField video={item} videoKey={videoKey} readAgain={readAgain} />
          </FormSection>
          {item.studio?.replaceable && (
            <FormSection title={t("studio.replace.title")} lead={t("studio.replace.lead")}>
              <ReplaceFile item={item} onStored={store} />
            </FormSection>
          )}
        </aside>

        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <Tabs<EditorTab>
            className="mb-4"
            value={tab}
            onChange={onTabChange}
            items={[
              { value: "details", label: t("studio.editor.tabs.details") },
              { value: "subtitles", label: t("studio.editor.tabs.subtitles") },
              { value: "analytics", label: t("studio.editor.tabs.analytics") },
            ]}
          />
          {tab === "details" && (
            <form.AppForm>
              <form.Form>
                <DetailsForm
                  form={form}
                  durationSeconds={summary.durationSeconds}
                  playerTime={item.playback ? () => player.current?.currentTime() ?? 0 : undefined}
                />
                <div
                  className={cn(
                    "sticky bottom-24 z-10 mt-5 flex items-center justify-end gap-3 md:bottom-4",
                    !dirty && "pointer-events-none opacity-0",
                  )}
                  aria-hidden={!dirty}
                >
                  <p className="sticker-sm rounded-full bg-surface px-4 py-2 text-sm font-bold">
                    <SteadyText
                      className="items-center"
                      others={[
                        t("studio.editor.unsaved"),
                        t("studio.editor.problem.title"),
                        t("studio.editor.problem.chapters"),
                      ]}
                    >
                      {problem && problemSaid
                        ? t(`studio.editor.problem.${problem}`)
                        : t("studio.editor.unsaved")}
                    </SteadyText>
                  </p>
                  <form.SubmitButton
                    size="lg"
                    className="shadow-pop"
                    disabled={!dirty}
                    tabIndex={dirty ? 0 : -1}
                  >
                    {t("actions.save")}
                  </form.SubmitButton>
                </div>
              </form.Form>
            </form.AppForm>
          )}
          {tab === "subtitles" && <SubtitlesTab videoId={summary.id} />}
          {tab === "analytics" && (
            <div className="flex flex-col gap-4">
              <RangePicker days={days} onChange={setDays} />
              <VideoAnalytics
                videoId={summary.id}
                durationSeconds={summary.durationSeconds}
                days={days}
              />
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}

/** While the upload is being processed: how far it is, live, and what happens next. */
function ProcessingCard({
  item,
  asset,
}: {
  item: video.Video;
  /** How the upload is, as last told. */
  asset: media.Asset | undefined;
}) {
  const { t } = useTranslation("video");
  const failed = item.summary?.processing === ProcessingState.FAILED;
  return (
    <section
      className="sticker rounded-card bg-surface p-4"
      data-testid="processing-card"
      aria-live="polite"
    >
      <p className="text-3xl" aria-hidden>
        {failed ? "😢" : "⏳"}
      </p>
      {failed ? (
        <>
          <h2 className="mt-1 font-black">{t("studio.processing.failedTitle")}</h2>
          <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">
            {t(`studio.processing.reasons.${item.studio?.processingError || "PROCESSING_FAILED"}`, {
              defaultValue: t("studio.processing.reasons.PROCESSING_FAILED"),
            })}
          </p>
        </>
      ) : (
        <div className="mt-1">
          <ProcessingProgress
            title={t("studio.processing.title")}
            lead={t("studio.processing.lead")}
            progress={asset?.progress ?? 0}
            checking={beingChecked(asset)}
          />
        </div>
      )}
    </section>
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
  leave,
}: {
  item: video.Video;
  /** The upload is made and only being checked. */
  checking: boolean;
  videoKey: string;
  draft: DetailsDraft;
  dirty: boolean;
  problem: string | null;
  saveDraft(): Promise<unknown>;
  onStored(updated: video.Video | undefined): void;
  /** Goes away from the details of the deleted video. */
  leave: LeaveGuard["leave"];
}) {
  const { t } = useTranslation("video");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const summary = item.summary as video.VideoSummary;
  const [publishing, setPublishing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const failed = summary.processing === ProcessingState.FAILED;
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: "video" }));

  const unpublish = useMutation({
    mutationFn: () => videoClient().unpublishVideo({ videoId: summary.id }),
    onSuccess: ({ video: updated }) => {
      onStored(updated);
      say(VIDEO_ANSWERS, "studio.toast.unpublished");
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: () => videoClient().deleteVideo({ videoId: summary.id }),
    onSuccess: () => {
      setDeleting(false);
      removeVideoEverywhere(queryClient, summary.id);
      queryClient.removeQueries({ queryKey: videoKeys.video(videoKey) });
      void queryClient.invalidateQueries({ queryKey: videoKeys.channels });
      say(VIDEO_ANSWERS, "studio.toast.deleted");
      void leave(() => navigate({ to: "/studio/videos" }));
    },
    onError: (error) => {
      setDeleting(false);
      onError(error);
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
    <section
      className="sticker rounded-card bg-surface p-4"
      data-testid="video-status"
      aria-label={t("studio.status.title")}
    >
      <VideoStateChips summary={summary} checking={checking} />
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{lead}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {summary.status === VideoStatus.DRAFT ? (
          <Button
            size="sm"
            icon={<Rocket className="size-4" />}
            disabled={failed}
            onClick={() => setPublishing(true)}
          >
            {t("studio.publish.action")}
          </Button>
        ) : (
          <>
            {summary.status === VideoStatus.SCHEDULED && (
              <Button
                size="sm"
                icon={<Rocket className="size-4" />}
                onClick={() => setPublishing(true)}
              >
                {t("studio.publish.change")}
              </Button>
            )}
            <Button
              size="sm"
              variant="secondary"
              icon={<EyeOff className="size-4" />}
              loading={unpublish.isPending}
              onClick={() => unpublish.mutate()}
            >
              {summary.status === VideoStatus.SCHEDULED
                ? t("studio.publish.cancelSchedule")
                : t("studio.publish.unpublish")}
            </Button>
          </>
        )}
        <Link
          to="/watch/$videoId"
          params={{ videoId: summary.shortId }}
          search={{}}
          className="pressable sticker inline-flex h-9 items-center gap-2 rounded-full bg-surface px-4 text-sm font-bold"
        >
          <Play className="size-4" />
          {t("studio.videos.watch")}
        </Link>
        <Button
          variant="ghost"
          size="icon-sm"
          className="ml-auto text-danger"
          aria-label={t("studio.deleteVideo")}
          onClick={() => setDeleting(true)}
        >
          <Trash2 className="size-5" />
        </Button>
      </div>

      <PublishDialog
        open={publishing}
        onOpenChange={setPublishing}
        summary={summary}
        visibility={draft.visibility}
        circleId={draft.circleId}
        blocked={dirty && problem !== null}
        // What was typed goes with the video: unsaved details are saved before it is published.
        beforePublish={dirty ? saveDraft : undefined}
        onPublished={onStored}
      />
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t("studio.confirmDelete", { title: summary.title || t("studio.overview.untitled") })}
        description={t("studio.confirmDeleteBody")}
        confirmLabel={t("actions.delete")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </section>
  );
}

/** Publishing: for whom, and when — now, or at a time the creator picks. */
function PublishDialog({
  open,
  onOpenChange,
  summary,
  visibility,
  circleId,
  blocked,
  beforePublish,
  onPublished,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  summary: video.VideoSummary;
  /** The audience chosen in the details form. */
  visibility: common.Visibility;
  /** Its circle, for CIRCLE. */
  circleId: string;
  /** The details have a problem that must be fixed first. */
  blocked: boolean;
  beforePublish?(): Promise<unknown>;
  onPublished(updated: video.Video | undefined): void;
}) {
  const { t } = useTranslation("video");
  const first = common.Visibility.PUBLIC;
  const map = useOnTheMap();
  const form = useAppForm({
    defaultValues: {
      // "Publish" on a video that is still private means: show it to people.
      visibility: (visibility === common.Visibility.PRIVATE
        ? first
        : visibility) as common.Visibility,
      circleId,
      when: (summary.scheduledAt && !publishesWhenReady(summary) ? "later" : "now") as
        | "now"
        | "later",
      at: toLocalInput(
        summary.scheduledAt
          ? new Date(toMillis(summary.scheduledAt))
          : new Date(Date.now() + 3_600_000),
      ),
    },
    onSubmit: async ({ value, formApi }) => {
      const later = value.when === "later";
      try {
        await beforePublish?.();
        const { video: updated } = await videoClient().publishVideo({
          videoId: summary.id,
          visibility: value.visibility,
          circleId: value.visibility === common.Visibility.CIRCLE ? value.circleId : "",
          publishAt: later ? fromDate(new Date(value.at)) : undefined,
          onMap: map.onMap && !later,
        });
        onPublished(updated);
        onOpenChange(false);
        say(
          VIDEO_ANSWERS,
          updated?.summary?.status === VideoStatus.PUBLISHED
            ? "studio.toast.published"
            : later
              ? "studio.toast.scheduled"
              : "studio.toast.publishWhenReady",
        );
      } catch (error) {
        showRefusal(formApi, error, PUBLISH_FIELD_OF_REASON, "video");
      }
    },
  });
  const { when, ...audience } = useStore(form.store, (state) => state.values);

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("studio.publish.title")}
        description={
          summary.processing === ProcessingState.PROCESSING
            ? t("studio.publish.leadProcessing")
            : t("studio.publish.lead")
        }
        submitLabel={when === "later" ? t("studio.publish.schedule") : t("studio.publish.now")}
        submitProps={{
          icon:
            when === "later" ? <CalendarClock className="size-4" /> : <Eye className="size-4" />,
          disabled: blocked,
        }}
      >
        <AudienceFields
          value={audience}
          onChange={(next) => {
            form.setFieldValue("visibility", next.visibility);
            form.setFieldValue("circleId", next.circleId);
          }}
        />
        <Tabs<"now" | "later">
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
                new Date(value).getTime() > Date.now() ? undefined : t("studio.publish.atInvalid"),
            }}
          >
            {(field) => (
              <field.TextField
                namespace="video"
                label={t("studio.publish.at")}
                type="datetime-local"
                min={toLocalInput(new Date())}
                hint={t("studio.publish.atHint")}
              />
            )}
          </form.AppField>
        )}
        <OnTheMapSwitch place={map} idle={when === "later"} />
        <FormError error={blocked ? t("studio.publish.fixFirst") : undefined} />
      </FormDialog>
    </form.AppForm>
  );
}
