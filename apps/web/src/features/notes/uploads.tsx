import type { media } from "@tokuly/api";
import { AssetFailedError } from "@tokuly/core/errors";
import type { UploadStage } from "@tokuly/core/media";
import { beingChecked, chosenPeopleOnly } from "@tokuly/core/media";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { CircleAlert, Film, RotateCw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { type ForEveryone, NotForEveryone, UploadVeil } from "#/components/being-checked";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { uploadFile, waitForAsset } from "#/lib/upload";
import { useTranslation } from "#/lib/use-translation";

/** A picture or video picked for a note, a story or a drop, on its way to the server or already there. */
export interface Upload {
  key: string;
  kind: "image" | "video";
  /** A local preview of the picked file; the address of one that was attached before. */
  previewUrl: string;
  /** 0..1 while the bytes go up. */
  progress: number;
  status: UploadStage | "ready" | "failed";
  /** Of a failed one: sending the same file again can help. */
  again?: boolean;
  /** Set once the asset can be attached: the one of the first purpose it is for. */
  assetId?: string;
  /** The same for each purpose it is for. */
  assets: Assets;
  /** It can be attached only to what chosen people see. */
  chosenOnly?: boolean;
}

type Assets = Partial<Record<media.AssetPurpose, string>>;

/** One file on its way for one purpose: the server keeps an asset per purpose. */
type Sent = Pick<Upload, "progress" | "status" | "again" | "assetId" | "chosenOnly">;

interface Picked extends Pick<Upload, "key" | "kind" | "previewUrl"> {
  /** Not of one that was attached before: it has been sent. */
  file?: File;
  sent: Partial<Record<media.AssetPurpose, Sent>>;
  controller: AbortController;
}

export interface UploadRules {
  /**
   * What the file at `index` is uploaded for, usually one purpose. What a form makes of its
   * pictures may change while it is open: a purpose that joins later is uploaded for then, one that
   * leaves is no longer waited for, and a file with none waits here.
   */
  purposes(kind: Upload["kind"], index: number): readonly media.AssetPurpose[];
  maxItems: number;
  /** A video comes alone and pictures do not mix with it (notes). */
  videoAlone?: boolean;
  /** What is attached from the start (a draft's): it has been sent, for `purpose`. */
  attached?(): readonly (Pick<Upload, "kind" | "previewUrl"> & {
    assetId: string;
    purpose: media.AssetPurpose;
  })[];
}

const fileKind = (file: File): Upload["kind"] | undefined =>
  file.type.startsWith("image/") ? "image" : file.type.startsWith("video/") ? "video" : undefined;

const START: Sent = { progress: 0, status: "uploading" };

/** A picked file as its tile shows it: as far as the slowest of the uploads it is wanted for. */
function shown(
  { key, kind, previewUrl, sent }: Picked,
  wanted: readonly media.AssetPurpose[],
): Upload {
  const parts = wanted.map((purpose) => sent[purpose] ?? START);
  const [first] = parts;
  const failed = parts.filter((part) => part.status === "failed");
  const slowest = failed[0] ?? parts.find((part) => part.status !== "ready");
  return {
    key,
    kind,
    previewUrl,
    progress: Math.min(1, ...parts.map((part) => part.progress)),
    status: slowest?.status ?? "ready",
    again: failed.length > 0 && failed.every((part) => part.again),
    assetId: first?.assetId,
    assets: Object.fromEntries(wanted.map((purpose) => [purpose, sent[purpose]?.assetId])),
    chosenOnly: parts.some((part) => part.chosenOnly),
  };
}

/**
 * Pictures and videos being attached: each picked file is uploaded and
 * processed in the background while its preview shows, can be taken out
 * again, and yields an asset ID once ready. One that failed stays, so that
 * nothing is posted without it unnoticed: it is sent again or taken out. Files
 * that break the rules (too many, a video next to pictures, something that is
 * neither) are refused with a toast.
 */
export function useUploads(rules: UploadRules) {
  const [picked, setPicked] = useState<Picked[]>(() =>
    (rules.attached?.() ?? []).map(({ assetId, purpose, ...item }) => ({
      ...item,
      key: assetId,
      sent: { [purpose]: { progress: 1, status: "ready", assetId } },
      controller: new AbortController(),
    })),
  );
  // The latest list, for the checks in `add` (several files may arrive before a render). Every change goes through `update`.
  const current = useRef<Picked[]>(picked);

  const update = (next: Picked[]) => {
    current.current = next;
    setPicked(next);
  };
  const patch = (key: string, purpose: media.AssetPurpose, change: Partial<Sent>) =>
    update(
      current.current.map((item) =>
        item.key === key
          ? {
              ...item,
              sent: { ...item.sent, [purpose]: { ...START, ...item.sent[purpose], ...change } },
            }
          : item,
      ),
    );

  const remove = (key: string) => {
    const item = current.current.find((each) => each.key === key);
    if (item) {
      item.controller.abort();
      URL.revokeObjectURL(item.previewUrl);
    }
    update(current.current.filter((each) => each.key !== key));
  };

  const start = async ({ key, file, controller }: Picked, purpose: media.AssetPurpose) => {
    if (!file) return;
    try {
      const asset = await uploadFile(file, {
        purpose,
        signal: controller.signal,
        onProgress: (progress) => patch(key, purpose, { progress }),
      });
      patch(key, purpose, { status: "processing", progress: 1 });
      const ready = await waitForAsset(
        asset.id,
        (update) =>
          patch(key, purpose, { status: beingChecked(update) ? "checking" : "processing" }),
        controller.signal,
      );
      patch(key, purpose, {
        status: "ready",
        assetId: ready.id,
        chosenOnly: chosenPeopleOnly(ready),
      });
    } catch (error) {
      if (controller.signal.aborted) return;
      // What the server made of the file and refused, it refuses again.
      patch(key, purpose, { status: "failed", again: !(error instanceof AssetFailedError) });
      const why =
        error instanceof AssetFailedError && error.reason === "PROCESSING_FAILED"
          ? i18n.t("uploads.failed", { ns: "notes" })
          : errorMessage(error, { namespace: "notes" });
      toast.error(why);
    }
  };

  /** Sends a failed file again, for what it failed for. */
  const retry = (key: string) => {
    const item = current.current.find((each) => each.key === key);
    for (const purpose of Object.keys(item?.sent ?? {}).map(Number) as media.AssetPurpose[]) {
      if (item?.sent[purpose]?.status !== "failed") continue;
      patch(key, purpose, START);
      void start(item, purpose);
    }
  };

  /** Starts what a file is wanted for and has not been sent for yet. */
  const send = () => {
    for (const [index, item] of current.current.entries())
      for (const purpose of rules.purposes(item.kind, index)) {
        if (item.sent[purpose]) continue;
        patch(item.key, purpose, START);
        void start(item, purpose);
      }
  };
  // After every render: what the files are for may have changed with it.
  useEffect(send);

  const add = (files: Iterable<File>) => {
    for (const file of files) {
      const kind = fileKind(file);
      const existing = current.current;
      if (!kind) {
        say(NOTES_ANSWERS, "uploads.unsupported");
        continue;
      }
      if (existing.length >= rules.maxItems) {
        say(NOTES_ANSWERS, "uploads.tooMany", { count: rules.maxItems });
        break;
      }
      if (
        rules.videoAlone &&
        existing.length > 0 &&
        (kind === "video" || existing.some((item) => item.kind === "video"))
      ) {
        say(NOTES_ANSWERS, "uploads.videoAlone");
        continue;
      }
      update([
        ...existing,
        {
          key: crypto.randomUUID(),
          kind,
          previewUrl: URL.createObjectURL(file),
          file,
          sent: {},
          controller: new AbortController(),
        },
      ]);
    }
  };

  // Leaving the composer cancels what is still on its way and frees the previews.
  useEffect(
    () => () => {
      for (const { controller, previewUrl } of current.current) {
        controller.abort();
        URL.revokeObjectURL(previewUrl);
      }
    },
    [],
  );

  const uploads = picked.map((item, index) => shown(item, rules.purposes(item.kind, index)));
  return {
    uploads,
    add,
    remove,
    retry,
    /** Something is still uploading or being processed, or failed and is neither sent again nor taken out. */
    busy: uploads.some((upload) => upload.status !== "ready"),
    /** Asset IDs of everything attached, in order; only complete once `busy` is false. */
    assetIds: uploads.flatMap((upload) => (upload.assetId ? [upload.assetId] : [])),
    /** Room for more files, and for which kinds. */
    canAdd:
      uploads.length < rules.maxItems &&
      !(rules.videoAlone && uploads.some((upload) => upload.kind === "video")),
  };
}

/** One attached file: its preview, the upload's progress or failure on top, and a button to take it out. */
export function UploadTile({
  upload,
  onRemove,
  onRetry,
  everyone,
  className,
}: {
  upload: Upload;
  onRemove(): void;
  onRetry(): void;
  /** Set while the post is for everyone: an upload that cannot be says so. */
  everyone?: ForEveryone;
  className?: string;
}) {
  const { t } = useTranslation("notes");
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border-2 border-ink bg-surface-3",
        className,
      )}
      data-testid="upload"
      data-status={upload.status}
    >
      {upload.kind === "video" ? (
        <>
          <video
            src={upload.previewUrl}
            muted
            playsInline
            preload="metadata"
            className="size-full object-cover"
          />
          {upload.status !== "failed" && (
            <span className="absolute bottom-1.5 left-1.5 grid size-6 place-items-center rounded-full bg-black/60 text-white">
              <Film className="size-3.5" />
            </span>
          )}
        </>
      ) : (
        <img src={upload.previewUrl} alt="" className="size-full object-cover" />
      )}
      {upload.status === "failed" ? (
        <FailedVeil onRetry={upload.again ? onRetry : undefined} />
      ) : (
        upload.status !== "ready" && <UploadVeil stage={upload.status} progress={upload.progress} />
      )}
      {everyone && upload.chosenOnly && (
        // Beside the mark of a video, which keeps its corner.
        <NotForEveryone everyone={everyone} className={upload.kind === "video" ? "pl-9" : ""} />
      )}
      <button
        type="button"
        aria-label={t("uploads.remove")}
        onClick={onRemove}
        className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-black/65 text-white hover:bg-black/85"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

/** In the place of `UploadVeil` once the file did not get there; pressed, it is sent again where that can help. */
function FailedVeil({ onRetry }: { onRetry?: () => void }) {
  const { t } = useTranslation("notes");
  const look =
    "@container absolute inset-0 grid size-full place-items-center bg-black/65 text-white";
  // A tile of a row has room for the sign alone, clear of the button that takes the file out: the toast said why.
  const sign =
    "absolute bottom-1.5 left-1.5 flex flex-col items-center gap-1 text-center @min-[7rem]:static";
  const words = "hidden text-xs leading-tight font-black @min-[7rem]:block";
  if (!onRetry)
    return (
      <span className={look} role="img" aria-label={t("uploads.notSent")}>
        <span className={sign}>
          <CircleAlert className="size-6" />
          <span className={words}>{t("uploads.notSent")}</span>
        </span>
      </span>
    );
  return (
    <button
      type="button"
      onClick={onRetry}
      aria-label={`${t("uploads.notSent")} ${t("common:actions.retry")}`}
      className={cn(look, "hover:bg-black/75")}
    >
      <span className={sign}>
        <RotateCw className="size-6" />
        <span className={words}>{t("uploads.notSent")}</span>
        <span className={cn(words, "underline")}>{t("common:actions.retry")}</span>
      </span>
    </button>
  );
}
