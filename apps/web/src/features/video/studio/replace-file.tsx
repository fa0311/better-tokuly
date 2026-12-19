import { useMutation } from "@tanstack/react-query";
import { media, toMillis, video } from "@tokuly/api";
import { FileVideo, RefreshCw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { type MediaRules, useAddMedia, videoLimitOf } from "#/features/media";
import { errorMessage } from "#/lib/errors";
import { uploadFile, waitForAsset } from "#/lib/upload";
import { useTranslation } from "#/lib/use-translation";
import { videoClient } from "../api";

const { ProcessingState } = video;

const VIDEO: MediaRules = {
  kinds: ["video"],
  types: ["video/*", ".mkv", ".avi"],
  max: 1,
  maxVideoSeconds: videoLimitOf(media.AssetPurpose.VIDEO),
};

type Step =
  | { kind: "idle" }
  | { kind: "confirm"; file: File }
  | { kind: "uploading"; file: File; progress: number }
  | { kind: "uploadFailed"; reason: string };

/**
 * The studio's "replace the file": a new upload takes the place of the one
 * the video plays, keeping its link, text, comments and counts. The current
 * file plays until the new one is ready; the server then switches and the
 * owner hears of it (`video_updated`), which reads this video again.
 */
export function ReplaceFile({
  item,
  onStored,
}: {
  item: video.Video;
  onStored(updated: video.Video | undefined): void;
}) {
  const { t, i18n } = useTranslation("video");
  const summary = item.summary as video.VideoSummary;
  const replacement = item.studio?.replacement;
  const [step, setStep] = useState<Step>({ kind: "idle" });
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  const input = useAddMedia({
    rules: VIDEO,
    onAdd: ([file]) => setStep({ kind: "confirm", file }),
    testId: "replace-file",
    label: t("studio.replace.choose"),
  });

  const start = useMutation({
    mutationFn: async (file: File) => {
      abort.current?.abort();
      const controller = new AbortController();
      abort.current = controller;
      setStep({ kind: "uploading", file, progress: 0 });
      const asset = await uploadFile(file, {
        purpose: media.AssetPurpose.VIDEO,
        signal: controller.signal,
        onProgress: (progress) =>
          setStep((current) =>
            current.kind === "uploading" && current.file === file
              ? { ...current, progress }
              : current,
          ),
      });
      return (await videoClient().replaceVideoFile({ videoId: summary.id, assetId: asset.id }))
        .video;
    },
    onSuccess: (updated) => {
      setStep({ kind: "idle" });
      onStored(updated);
      toast.success(t("studio.replace.started"));
    },
    onError: (error) => {
      if (abort.current?.signal.aborted) return setStep({ kind: "idle" });
      setStep({ kind: "uploadFailed", reason: errorMessage(error, { namespace: "video" }) });
    },
  });

  const drop = useMutation({
    mutationFn: async () =>
      (await videoClient().cancelVideoReplacement({ videoId: summary.id })).video,
    onSuccess: (updated) => {
      onStored(updated);
      toast.success(t("studio.replace.cancelled"));
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "video" })),
  });

  const replacedAt = item.replacedAt
    ? new Date(toMillis(item.replacedAt)).toLocaleDateString(i18n.language, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : undefined;
  const timed = item.subtitles.length > 0 || item.chapters.length > 0;
  const failed = replacement?.processing === ProcessingState.FAILED;

  return (
    <div className="flex flex-col gap-3" data-testid="replace-file-section">
      {input.node}
      {replacedAt && (
        <p className="text-sm font-bold" data-testid="replaced-at">
          <RefreshCw className="mr-1 inline size-4 align-[-3px]" aria-hidden />
          {t("studio.replace.replacedAt", { date: replacedAt })}
          {timed && (
            <span className="mt-0.5 block font-normal text-ink-soft">
              {t("studio.replace.subtitlesWarning")}
            </span>
          )}
        </p>
      )}

      {replacement ? (
        failed ? (
          <div role="alert" className="rounded-card bg-surface-2 p-3" data-testid="replace-failed">
            <p className="font-black">😢 {t("studio.replace.failedTitle")}</p>
            <p className="mt-0.5 text-sm text-ink-soft">
              {t(`studio.processing.reasons.${replacement.error || "PROCESSING_FAILED"}`, {
                defaultValue: t("studio.processing.reasons.PROCESSING_FAILED"),
              })}{" "}
              {t("studio.replace.failedLead")}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button size="sm" icon={<FileVideo className="size-4" />} onClick={input.open}>
                {t("studio.replace.retry")}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                loading={drop.isPending}
                onClick={() => drop.mutate()}
              >
                {t("studio.replace.cancel")}
              </Button>
            </div>
          </div>
        ) : (
          <ReplacementProgress
            assetId={replacement.assetId}
            cancelling={drop.isPending}
            onCancel={() => drop.mutate()}
          />
        )
      ) : step.kind === "uploading" ? (
        <div aria-live="polite" data-testid="replace-uploading">
          <p className="text-sm font-bold">
            {t("studio.replace.uploading", { percent: Math.round(step.progress * 100) })}
          </p>
          <Bar value={step.progress * 100} label={t("studio.replace.title")} />
          <Button
            size="sm"
            variant="ghost"
            className="mt-2"
            icon={<X className="size-4" />}
            onClick={() => abort.current?.abort()}
          >
            {t("actions.cancel")}
          </Button>
        </div>
      ) : (
        <>
          {step.kind === "uploadFailed" && (
            <p role="alert" className="text-sm text-danger">
              {t("studio.replace.uploadFailed", { reason: step.reason })}
            </p>
          )}
          <div>
            <Button
              size="sm"
              variant="secondary"
              icon={<RefreshCw className="size-4" />}
              onClick={input.open}
            >
              {t("studio.replace.action")}
            </Button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={step.kind === "confirm"}
        onOpenChange={(open) => !open && setStep({ kind: "idle" })}
        title={t("studio.replace.confirmTitle")}
        description={t("studio.replace.confirmBody")}
        confirmLabel={t("studio.replace.confirm")}
        onConfirm={() => step.kind === "confirm" && start.mutate(step.file)}
      />
    </div>
  );
}

/** The new file is being processed: how far, live, and a way to stop it. */
function ReplacementProgress({
  assetId,
  cancelling,
  onCancel,
}: {
  assetId: string;
  cancelling: boolean;
  onCancel(): void;
}) {
  const { t } = useTranslation("video");
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    // The switch itself is pushed to the owner (`video_updated`); this only shows how far it is.
    waitForAsset(assetId, (asset) => setProgress(asset.progress), abort.signal).catch(() => {});
    return () => abort.abort();
  }, [assetId]);
  return (
    <div aria-live="polite" data-testid="replace-processing">
      <p className="font-black">⏳ {t("studio.replace.processing")}</p>
      <p className="mt-0.5 text-sm text-ink-soft">{t("studio.replace.processingLead")}</p>
      <Bar value={progress} label={t("studio.replace.processing")} />
      <Button size="sm" variant="ghost" className="mt-2" loading={cancelling} onClick={onCancel}>
        {t("studio.replace.cancel")}
      </Button>
    </div>
  );
}

function Bar({ value, label }: { value: number; label: string }) {
  return (
    <div
      className="mt-2 h-3 overflow-hidden rounded-full border-2 border-ink bg-surface-3"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
    >
      <div
        className="h-full bg-lime transition-[width] duration-300"
        style={{ width: `${Math.max(4, value)}%` }}
      />
    </div>
  );
}
