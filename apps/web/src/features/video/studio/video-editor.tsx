import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { type media, toMillis, video } from "@tokuly/api";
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
import { DETAILS_FIELD_OF_REASON } from "@tokuly/core/video/rules";
import { EyeOff, Play, Rocket, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { BeingChecked } from "#/components/being-checked";
import { type LeaveGuard, useLeaveGuard } from "#/components/leave-guard";
import { Block, Heading } from "#/components/ui/block";
import { Button, buttonLook } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { NotRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { SteadyText } from "#/components/ui/steady-text";
import { Tabs } from "#/components/ui/tabs";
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
import type { ReadAgain } from "../player/engine";
import { type PlayerHandle, VideoPlayer } from "../player/player";
import { VideoAnalytics } from "./analytics";
import { DetailsForm } from "./details-form";
import { PublishDialog } from "./publish-dialog";
import { ReplaceFile } from "./replace-file";
import { ProcessingProgress, VideoStateChips } from "./shared";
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

  if (!item?.summary || !item.viewer?.isOwner) {
    return (
      <Page title={t("studio.editor.pageTitle")} back="/studio/videos" wide>
        <NotRead
          loading={
            <>
              <Skeleton className="h-40 rounded-card" />
              <Skeleton className="mt-4 h-96 rounded-card" />
            </>
          }
          query={query}
          namespace="video"
        />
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
          <Block
            card
            className="gap-4"
            title={t("studio.thumbnail.title")}
            lead={t("studio.thumbnail.lead")}
          >
            <ThumbnailField video={item} videoKey={videoKey} readAgain={readAgain} />
          </Block>
          {item.studio?.replaceable && (
            <Block
              card
              className="gap-4"
              title={t("studio.replace.title")}
              lead={t("studio.replace.lead")}
            >
              <ReplaceFile item={item} onStored={store} />
            </Block>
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
                    "sticky bottom-24 typing:bottom-2 z-10 mt-5 flex items-center justify-end gap-3 md:bottom-4",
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
            <VideoAnalytics videoId={summary.id} durationSeconds={summary.durationSeconds} />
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
        <Heading
          level={3}
          className="mt-1"
          lead={t(
            `studio.processing.reasons.${item.studio?.processingError || "PROCESSING_FAILED"}`,
            { defaultValue: t("studio.processing.reasons.PROCESSING_FAILED") },
          )}
        >
          {t("studio.processing.failedTitle")}
        </Heading>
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
      removeVideoEverywhere(queryClient, summary.id);
      queryClient.removeQueries({ queryKey: videoKeys.video(videoKey) });
      void queryClient.invalidateQueries({ queryKey: videoKeys.channels });
      say(VIDEO_ANSWERS, "studio.toast.deleted");
      void leave(() => navigate({ to: "/studio/videos" }));
    },
    onError: (error) => {
      onError(error);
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
    <section
      className="sticker rounded-card bg-surface p-4"
      data-testid="video-status"
      aria-label={t("studio.status.title")}
    >
      <div className="flex items-start gap-2">
        <VideoStateChips summary={summary} checking={checking} className="flex-1" />
        <Button
          variant="ghost"
          size="icon-sm"
          className="-mt-1.5 -mr-1.5 text-danger"
          aria-label={t("studio.deleteVideo")}
          onClick={() => setDeleting(true)}
        >
          <Trash2 className="size-5" />
        </Button>
      </div>
      {/* Some take a line more: published or taken back, what is under it stays. */}
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">
        <SteadyText others={LEADS.map((key) => t(`studio.status.${key}`))}>
          {t(`studio.status.${lead}`)}
        </SteadyText>
      </p>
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
          className={buttonLook({ variant: "secondary", size: "sm" })}
        >
          <Play className="size-4" />
          {t("studio.videos.watch")}
        </Link>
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
        send={() => remove.mutateAsync()}
      />
    </section>
  );
}
