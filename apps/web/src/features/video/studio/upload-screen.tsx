import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useBlocker, useNavigate } from "@tanstack/react-router";
import { common, media, video } from "@tokuly/api";
import { byteSize } from "@tokuly/core/format/bytes";
import { titleFromFile } from "@tokuly/core/video";
import { CircleCheck, FileVideo, Plus, UploadCloud, X } from "lucide-react";
import { type DragEvent, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { TextArea, TextField } from "#/components/ui/field";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { ChannelPicker } from "#/features/creator-studio/channel-picker";
import { useStudioChannel } from "#/features/creator-studio/channel-selection";
import { type MediaRules, useAddMedia, videoLimitOf } from "#/features/media";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { uploadFile } from "#/lib/upload";
import { useTranslation } from "#/lib/use-translation";
import { videoClient, videoKeys } from "../api";
import { useAccountLocked } from "../audience";
import { type Audience, AudienceFields, useFirstAudience } from "./audience-fields";
import { FormSection } from "./shared";

const VIDEO: MediaRules = {
  kinds: ["video"],
  types: ["video/*", ".mkv", ".avi"],
  max: 1,
  maxVideoSeconds: videoLimitOf(media.AssetPurpose.VIDEO),
};

interface Upload {
  file: File;
  /** 0…1 of the file's bytes that reached storage. */
  progress: number;
  /** Set once the file is up: the upload the video will play. */
  assetId?: string;
  failed?: string;
}

/**
 * `/studio/upload`: a video is chosen and goes up, and what publishing it takes is asked meanwhile:
 * its title and who sees it. 公開する publishes it as soon as the server has it ready; everything
 * else about it (tags, chapters, a date) is in the editor, which opens next either way.
 */
export function UploadScreen() {
  const { t } = useTranslation("video");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { query, channels, channel } = useStudioChannel();
  const input = useAddMedia({
    rules: VIDEO,
    onAdd: ([file]) => void start(file),
    testId: "video-file",
    label: t("studio.upload.choose"),
  });
  const abort = useRef<AbortController | null>(null);
  const [upload, setUpload] = useState<Upload | null>(null);
  const [title, setTitle] = useState("");
  /** The title the last file's name gave: another file's takes its place, what was typed stays. */
  const suggested = useRef("");
  const [description, setDescription] = useState("");
  /** A press without a title: the field says so until there is one. */
  const [titleMissed, setTitleMissed] = useState(false);
  const titleField = useRef<HTMLInputElement>(null);
  const first = useFirstAudience();
  // Asked before there is a file, so that the note under the audience is there with it (`LockedNote`).
  useAccountLocked();
  const [chosen, setAudience] = useState<Audience | null>(null);
  const audience = chosen ?? { visibility: first, circleId: "" };
  const [dragging, setDragging] = useState(false);

  // Leaving the page gives the upload up — so while one is under way (or up but not yet a draft),
  // leaving asks first: inside the app with a dialog, for a reload or a closed tab with the browser's own.
  useEffect(() => () => abort.current?.abort(), []);
  // Set the moment the upload became a draft: going on to the editor is not "leaving".
  const handedOver = useRef(false);
  const atRisk = () => upload !== null && !upload.failed && !handedOver.current;
  const blocker = useBlocker({
    shouldBlockFn: atRisk,
    enableBeforeUnload: atRisk,
    withResolver: true,
  });

  const start = async (file: File) => {
    if (!file.type.startsWith("video/") && !/\.(mp4|mov|m4v|webm|mkv|avi)$/i.test(file.name)) {
      toast.error(t("studio.upload.notVideo"));
      return;
    }
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    setUpload({ file, progress: 0 });
    const before = suggested.current;
    const suggestion = titleFromFile(file.name);
    suggested.current = suggestion;
    setTitle((current) => (current === "" || current === before ? suggestion : current));
    try {
      const asset = await uploadFile(file, {
        purpose: media.AssetPurpose.VIDEO,
        signal: controller.signal,
        onProgress: (progress) =>
          setUpload((current) => (current?.file === file ? { ...current, progress } : current)),
      });
      setUpload((current) =>
        current?.file === file ? { ...current, progress: 1, assetId: asset.id } : current,
      );
    } catch (error) {
      if (controller.signal.aborted) return;
      setUpload((current) =>
        current?.file === file
          ? { ...current, failed: errorMessage(error, { namespace: "video" }) }
          : current,
      );
    }
  };
  const cancel = () => {
    abort.current?.abort();
    setUpload(null);
  };

  const map = useOnTheMap();
  const refused = (error: unknown) => toast.error(errorMessage(error, { namespace: "video" }));
  const create = useMutation({
    mutationFn: async (then: "publish" | "draft") => {
      const { video: created } = await videoClient().createVideo({
        channelId: channel?.summary?.id ?? "",
        assetId: upload?.assetId ?? "",
        title: title.trim(),
        description: description.trim(),
      });
      const videoId = created?.summary?.id;
      if (then === "draft" || !videoId) return created;
      try {
        const { visibility, circleId } = audience;
        const { video: published } = await videoClient().publishVideo({
          videoId,
          visibility,
          circleId: visibility === common.Visibility.CIRCLE ? circleId : "",
          onMap: map.onMap,
        });
        toast.success(
          published?.summary?.status === video.VideoStatus.PUBLISHED
            ? t("studio.toast.published")
            : t("studio.toast.publishWhenReady"),
        );
        return published;
      } catch (error) {
        // The video is there as a draft: the editor opens with it, and offers to publish again.
        refused(error);
        return created;
      }
    },
    onSuccess: (created) => {
      const summary = created?.summary;
      if (!summary) return;
      // The editor opens with what was just created; the lists pick the new video up.
      handedOver.current = true;
      queryClient.setQueryData(videoKeys.video(summary.shortId), created);
      void queryClient.invalidateQueries({ queryKey: videoKeys.studio });
      void navigate({ to: "/studio/videos/$videoId", params: { videoId: summary.shortId } });
    },
    onError: refused,
  });
  // Until the editor is there: the upload is used, and a second press would be refused.
  const leaving = create.isPending || create.isSuccess;
  const finish = (then: "publish" | "draft") => {
    if (leaving) return;
    if (!title.trim()) {
      setTitleMissed(true);
      titleField.current?.focus();
      return;
    }
    create.mutate(then);
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    input.add(event.dataTransfer.files);
  };

  if (query.isPending) {
    return (
      <Page title={t("studio.upload.title")} back="/studio">
        <Skeleton className="h-72 rounded-card" />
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

  const percent = Math.round((upload?.progress ?? 0) * 100);
  const uploaded = Boolean(upload?.assetId);

  return (
    <Page title={t("studio.upload.title")} back="/studio">
      <div className="flex flex-col gap-4">
        <ChannelPicker channels={channels} selectedId={channel.summary?.id} />
        {channels.length > 1 && (
          <p className="px-1 text-sm text-ink-soft">
            {t("studio.upload.toChannel", { name: channel.summary?.name ?? "" })}
          </p>
        )}

        {input.node}

        {!upload ? (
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
        ) : (
          <>
            <section
              className="sticker rounded-card bg-surface p-4"
              aria-label={t("studio.upload.progress")}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "grid size-11 shrink-0 place-items-center rounded-2xl border-2 border-ink",
                    uploaded ? "bg-lime text-[#17122b]" : "bg-surface-2",
                  )}
                >
                  {uploaded ? <CircleCheck className="size-6" /> : <FileVideo className="size-6" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{upload.file.name}</p>
                  <p className="text-sm text-ink-soft" role="status" data-testid="upload-status">
                    {upload.failed
                      ? upload.failed
                      : uploaded
                        ? t("studio.upload.done", { size: byteSize(upload.file.size) })
                        : t("studio.upload.uploading", {
                            percent,
                            size: byteSize(upload.file.size),
                          })}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("studio.upload.cancel")}
                  disabled={leaving}
                  onClick={cancel}
                >
                  <X className="size-5" />
                </Button>
              </div>
              <div
                className="mt-3 h-3 overflow-hidden rounded-full border-2 border-ink bg-surface-3"
                role="progressbar"
                aria-label={t("studio.upload.progress")}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
              >
                <div
                  className={cn(
                    "h-full transition-[width] duration-200",
                    upload.failed ? "bg-danger" : "bg-lime",
                  )}
                  style={{ width: `${percent}%` }}
                />
              </div>
              {upload.failed && (
                <Button
                  variant="secondary"
                  className="mt-3"
                  onClick={() => void start(upload.file)}
                >
                  {t("actions.retry")}
                </Button>
              )}
            </section>

            <FormSection
              title={t("studio.upload.detailsTitle")}
              lead={t("studio.upload.detailsLead")}
            >
              <TextField
                ref={titleField}
                label={t("studio.editor.title")}
                value={title}
                error={titleMissed && !title.trim() ? t("studio.editor.titleRequired") : undefined}
                maxLength={100}
                placeholder={t("studio.editor.titlePlaceholder")}
                onChange={(event) => setTitle(event.target.value)}
              />
              <AudienceFields value={audience} onChange={setAudience} />
              <TextArea
                label={t("studio.editor.description")}
                value={description}
                maxLength={5000}
                placeholder={t("studio.editor.descriptionPlaceholder")}
                onChange={(event) => setDescription(event.target.value)}
              />
            </FormSection>

            <OnTheMapSwitch place={map} />
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                size="lg"
                variant="ghost"
                disabled={!uploaded || leaving}
                onClick={() => finish("draft")}
              >
                {t("studio.upload.asDraft")}
              </Button>
              <Button
                size="lg"
                disabled={!uploaded}
                loading={leaving}
                onClick={() => finish("publish")}
              >
                {t("studio.publish.action")}
              </Button>
            </div>
          </>
        )}
      </div>
      <ConfirmDialog
        open={blocker.status === "blocked"}
        onOpenChange={(open) => !open && blocker.reset?.()}
        title={t("studio.upload.leaveTitle")}
        description={t("studio.upload.leaveBody")}
        confirmLabel={t("studio.upload.leave")}
        danger
        onConfirm={() => blocker.proceed?.()}
      />
    </Page>
  );
}
