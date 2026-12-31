import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { media } from "@tokuly/api";
import { byteSize } from "@tokuly/core/format/bytes";
import { beingChecked } from "@tokuly/core/media";
import { SAID_BY, saysItself } from "@tokuly/core/notifications/said-here";
import {
  newUploadDetails,
  TITLE_MAX,
  titleFromFile,
  type UploadDetails,
  uploadProblem,
  uploadStage,
} from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { CircleCheck, FileVideo, Plus, RotateCw, UploadCloud, X } from "lucide-react";
import { type DragEvent, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { useAccountLocked } from "#/components/audience-field";
import { useNameOf } from "#/components/identity";
import { Block } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { TextArea, TextField } from "#/components/ui/field";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { ProgressBar } from "#/components/ui/progress-bar";
import { ChannelPicker } from "#/features/creator-studio/channel-picker";
import { useStudioChannel } from "#/features/creator-studio/channel-selection";
import { type MediaRules, useAddMedia, videoLimitOf } from "#/features/media";
import { type OnTheMap, OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { focusOnOpen } from "#/lib/focus";
import { say } from "#/lib/say";
import { useStandsOnBottom } from "#/lib/toast-room";
import { useTranslation } from "#/lib/use-translation";
import { playbackAgain, useVideo } from "../api";
import { AudienceFields } from "./audience-fields";
import { ThumbnailField } from "./thumbnail-field";
import {
  discardUpload,
  editUpload,
  keepUpload,
  publishUpload,
  retryUpload,
  startUpload,
  type UploadJob,
  useUploadJob,
  watchUpload,
} from "./upload-job";
import { useProcessing } from "./use-processing";

const VIDEO: MediaRules = {
  kinds: ["video"],
  types: ["video/*", ".mkv", ".avi"],
  max: 1,
  maxVideoSeconds: videoLimitOf(media.AssetPurpose.VIDEO),
  // It goes up as it was picked, at once.
  tools: [],
};

/**
 * `/studio/upload`: a video is chosen and goes up at once, and what publishing it takes is asked on
 * the same page meanwhile: its title, who sees it, its thumbnail. "Publish" can be pressed at any
 * time: the video goes out as soon as it is ready. The upload is not this page's (`upload-job.ts`):
 * left, it goes on and becomes a draft in the studio.
 */
export function UploadScreen() {
  const nameOf = useNameOf();
  const { t } = useTranslation("video");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { query, channels, channel } = useStudioChannel();
  const job = useUploadJob((state) => state.job);
  const input = useAddMedia({
    rules: VIDEO,
    onAdd: ([file]) => start(file),
    testId: "video-file",
    label: t("studio.upload.choose"),
  });
  // Asked before there is a file, so that the note under the audience is there with it (`LockedNote`).
  useAccountLocked();
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    watchUpload(true);
    const quiet = saysItself(SAID_BY.upload);
    return () => {
      watchUpload(false);
      quiet();
    };
  }, []);
  /** Chosen on this page: what takes the place of the button takes its focus. */
  const [choseHere, setChoseHere] = useState(false);

  const start = (file: File) => {
    if (!file.type.startsWith("video/") && !/\.(mp4|mov|m4v|webm|mkv|avi)$/i.test(file.name)) {
      say(VIDEO_ANSWERS, "studio.upload.notVideo");
      return;
    }
    setChoseHere(true);
    startUpload(file, channel?.summary?.id ?? "", newUploadDetails(), {
      queryClient,
      openUpload: () => void navigate({ to: "/studio/upload" }),
      openVideo: (videoId) => void navigate({ to: "/studio/videos/$videoId", params: { videoId } }),
    });
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    input.add(event.dataTransfer.files);
  };

  if (notRead(query)) {
    return (
      <Page title={t("studio.upload.title")} back="/studio">
        <NotRead
          query={query}
          namespace="video"
          loading={<Skeleton className="h-72 rounded-card" />}
        />
      </Page>
    );
  }
  if (!channel) {
    return (
      <Page title={t("studio.upload.title")} back="/studio">
        <EmptyState
          emoji="📡"
          title={t("studio.upload.needChannel")}
          body={t("studio.upload.needChannelBody")}
          action={
            <Link
              to="/studio/channels/new"
              search={{ resume: "video" }}
              className="pressable sticker inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 font-bold text-on-brand"
            >
              <Plus className="size-4" />
              {t("studio.welcome.action")}
            </Link>
          }
        />
      </Page>
    );
  }

  // The channel an upload goes to is settled with the file.
  const target = job ? channels.find(({ summary }) => summary?.id === job.channelId) : channel;
  return (
    <Page title={t("studio.upload.title")} back="/studio">
      <div className="flex flex-col gap-4">
        {!job && <ChannelPicker channels={channels} selectedId={channel.summary?.id} />}
        {channels.length > 1 && (
          <p className="px-1 text-sm text-ink-soft">
            {t("studio.upload.toChannel", { name: nameOf({ channel: target?.summary }) })}
          </p>
        )}

        {input.node}

        {job ? (
          <Upload job={job} focused={choseHere} />
        ) : (
          <button
            type="button"
            className={cn(
              "flex flex-col items-center gap-3 rounded-card border-[3px] border-dashed px-6 py-14 text-center transition-colors",
              dragging
                ? "border-brand bg-brand-soft"
                : "border-line bg-surface hover:border-ink-faint",
            )}
            onClick={input.open}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            <span className="sticker grid size-16 place-items-center rounded-3xl bg-brand text-on-brand">
              <UploadCloud className="size-8" />
            </span>
            <span className="text-xl font-black">{t("studio.upload.choose")}</span>
            <span className="max-w-xs text-sm leading-relaxed text-ink-soft">
              {t("studio.upload.hint")}
            </span>
          </button>
        )}
      </div>
    </Page>
  );
}

/** One upload: how far it is, its details, and the button that publishes it. */
function Upload({ job, focused }: { job: UploadJob; focused: boolean }) {
  const { t } = useTranslation(["video", "media"]);
  const { details } = job;
  const titleField = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (focused) focusOnOpen(titleField.current);
  }, [focused]);
  // Toasts rise above the button on a phone.
  const foot = useStandsOnBottom<HTMLDivElement>();
  /** Pressed with something missing: the line at the button says what, until it is there. */
  const [missed, setMissed] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const shortId = job.draft?.shortId ?? "";
  // Read again while it is processed: its thumbnail arrives, and it becomes ready.
  const query = useVideo(shortId);
  const item = query.data ?? undefined;
  const asset = useProcessing(item, shortId);
  const stage = uploadStage({
    failed: job.failed !== undefined,
    uploaded: job.assetId !== undefined,
    item,
  });
  const suggestion = titleFromFile(job.file.name);
  const publishing = details.publish && job.settling && job.draft !== undefined;
  const edit = (patch: Partial<UploadDetails>) => editUpload(patch);
  const chosen = useOnTheMap();
  // Once publishing was asked for, what it was asked with is what counts.
  const map: OnTheMap = {
    ...chosen,
    onMap: details.publish ? details.onMap : chosen.onMap,
    choose: (onMap) => {
      chosen.choose(onMap);
      edit({ onMap });
    },
  };
  const discard = useMutation({
    mutationFn: discardUpload,
    onError: (error) => toast.error(errorMessage(error, { namespace: "video" })),
  });

  const percent = Math.round(
    stage === "processing" ? (asset?.progress ?? 0) : stage === "ready" ? 100 : job.progress * 100,
  );
  const line = {
    failed: job.failed ?? "",
    uploading: t("studio.upload.uploading", { percent, size: byteSize(job.file.size) }),
    saving: t("studio.upload.saving"),
    processing: beingChecked(asset)
      ? t("media:check.short")
      : t("studio.upload.processing", { percent }),
    ready: t("studio.upload.ready"),
    unusable: t(
      `studio.processing.reasons.${item?.studio?.processingError || "PROCESSING_FAILED"}`,
      { defaultValue: t("studio.processing.reasons.PROCESSING_FAILED") },
    ),
  }[stage];
  const wrong = stage === "failed" || stage === "unusable";
  const note =
    stage === "unusable"
      ? "unusable"
      : details.publish
        ? "whenReady"
        : stage === "ready"
          ? "ready"
          : "before";

  const problem = uploadProblem(details);
  const missing = missed && stage !== "unusable" ? problem : null;
  const publish = () => {
    if (!problem) return publishUpload(map.onMap);
    setMissed(true);
    if (problem === "title") titleField.current?.focus();
  };

  return (
    <>
      <section
        className="sticker rounded-card bg-surface p-4"
        aria-label={t("studio.upload.progress")}
      >
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "grid size-11 shrink-0 place-items-center rounded-2xl border-2 border-ink",
              stage === "ready" ? "bg-lime text-[#17122b]" : "bg-surface-2",
            )}
          >
            {stage === "ready" ? (
              <CircleCheck className="size-6" />
            ) : (
              <FileVideo className="size-6" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold">{job.file.name}</p>
            {/* Two lines of room: what it says never moves what is under it. */}
            <p
              className={cn(
                "line-clamp-2 h-10 text-sm leading-5",
                wrong ? "font-bold text-danger" : "text-ink-soft",
              )}
              role="status"
              data-testid="upload-status"
            >
              {line}
            </p>
          </div>
          <Button
            variant="secondary"
            size="icon-sm"
            className={cn(stage !== "failed" && "invisible")}
            aria-label={t("actions.retry")}
            onClick={retryUpload}
          >
            <RotateCw className="size-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("studio.upload.cancel")}
            disabled={publishing}
            onClick={() => setDiscarding(true)}
          >
            <X className="size-5" />
          </Button>
        </div>
        <ProgressBar
          value={percent / 100}
          label={t("studio.upload.progress")}
          tone={wrong ? "danger" : "lime"}
          className="mt-3"
        />
      </section>

      <Block
        card
        className="gap-4"
        title={t("studio.upload.detailsTitle")}
        lead={t("studio.upload.detailsLead")}
      >
        <div className="flex flex-col gap-2">
          <TextField
            ref={titleField}
            label={t("studio.editor.title")}
            value={details.title}
            aria-invalid={missing === "title" || undefined}
            maxLength={TITLE_MAX}
            placeholder={t("studio.editor.titlePlaceholder")}
            onChange={(event) => edit({ title: event.target.value })}
          />
          {suggestion && (
            <button
              type="button"
              data-testid="title-suggestion"
              className={cn(
                "pressable h-9 max-w-full self-start truncate rounded-full bg-brand-soft px-4 text-sm font-bold text-brand-strong",
                details.title && "invisible",
              )}
              onClick={() => {
                edit({ title: suggestion });
                focusOnOpen(titleField.current);
              }}
            >
              {t("studio.upload.suggestion", { title: suggestion })}
            </button>
          )}
        </div>
        <AudienceFields
          value={details}
          onChange={({ visibility, circleId }) =>
            edit({ visibility, circleId, audienceChosen: true })
          }
        />
        <TextArea
          label={t("studio.editor.description")}
          value={details.description}
          maxLength={5000}
          placeholder={t("studio.editor.descriptionPlaceholder")}
          onChange={(event) => edit({ description: event.target.value })}
        />
        <AdultsOnlySwitch
          checked={details.adultsOnly}
          onChange={(adultsOnly) => edit({ adultsOnly })}
        />
      </Block>

      <Block
        card
        className="gap-4"
        title={t("studio.thumbnail.title")}
        lead={t("studio.thumbnail.lead")}
      >
        <ThumbnailField video={item} videoKey={shortId} readAgain={playbackAgain(query)} />
      </Block>

      <div
        ref={foot}
        className="sticker sticky bottom-24 typing:bottom-2 z-10 flex flex-col gap-3 rounded-card bg-surface p-3 md:bottom-4"
      >
        <OnTheMapSwitch place={map} />
        <div className="flex items-center gap-3">
          <p
            className={cn(
              "line-clamp-3 h-15 min-w-0 flex-1 content-center text-sm leading-5 font-bold",
              missing && "text-danger",
            )}
            data-testid="upload-note"
            role="status"
          >
            {t(missing ? `studio.editor.problem.${missing}` : `studio.upload.note.${note}`)}
          </p>
          <Button
            size="lg"
            className="shrink-0"
            variant={details.publish ? "secondary" : "primary"}
            disabled={stage === "unusable"}
            loading={publishing}
            labels={[t("studio.publish.action"), t("studio.upload.undo")]}
            onClick={details.publish ? keepUpload : publish}
          >
            {t(details.publish ? "studio.upload.undo" : "studio.publish.action")}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={discarding}
        onOpenChange={setDiscarding}
        title={t("studio.upload.discardTitle")}
        description={t("studio.upload.discardBody")}
        confirmLabel={t("studio.upload.cancel")}
        danger
        send={() => discard.mutateAsync()}
      />
    </>
  );
}
