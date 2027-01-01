import { useMutation, useQueryClient } from "@tanstack/react-query";
import { media, type video } from "@tokuly/api";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { Camera, ImagePlus, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { BeingChecked, UploadVeil } from "#/components/being-checked";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { type MediaRules, useAddMedia } from "#/features/media";
import { errorMessage } from "#/lib/errors";
import { JPEG_QUALITY } from "#/lib/picture";
import { say } from "#/lib/say";
import { uploadAndProcess } from "#/lib/upload";
import { useUploadState } from "#/lib/upload-stage";
import { useTranslation } from "#/lib/use-translation";
import { useOwnPicture } from "#/lib/withheld";
import { storeVideo, videoClient } from "../api";
import type { ReadAgain } from "../player/engine";
import { type PlayerHandle, VideoPlayer } from "../player/player";
import { imageUrl } from "../video-card";

/** A video's thumbnail, shown 16:9. */
const THUMBNAIL: MediaRules = {
  kinds: ["image"],
  types: ["image/png", "image/jpeg", "image/webp"],
  max: 1,
  aspect: 16 / 9,
};

/** The frame the player is showing, as a JPEG. */
function captureFrame(element: HTMLVideoElement): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = element.videoWidth;
  canvas.height = element.videoHeight;
  const context = canvas.getContext("2d");
  if (!context || canvas.width === 0) return Promise.reject(new Error("no frame to capture"));
  context.drawImage(element, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("could not encode the frame"))),
      "image/jpeg",
      JPEG_QUALITY,
    ),
  );
}

/**
 * The picture a video is known by. It starts as a frame chosen by the
 * server; the creator can upload their own, or stop the video on a moment
 * they like and use that. Each choice is saved at once.
 */
export function ThumbnailField({
  video: item,
  videoKey,
  readAgain,
}: {
  /** Missing while its file is still going up: the room is there, and nothing can be pressed yet. */
  video: video.Video | undefined;
  /** The ID the video's query is keyed by. */
  videoKey: string;
  readAgain: ReadAgain;
}) {
  const { t } = useTranslation("video");
  const queryClient = useQueryClient();
  const input = useAddMedia({
    rules: THUMBNAIL,
    onAdd: ([file]) => change.mutate(file),
    label: t("studio.thumbnail.upload"),
  });
  const picker = useRef<PlayerHandle>(null);
  const [picking, setPicking] = useState(false);
  const summary = item?.summary;
  const current = imageUrl(summary?.thumbnail, 320);

  const { withheld, onError } = useOwnPicture(summary?.thumbnail, true);
  const sending = useUploadState();

  /** Uploads `image` as the thumbnail, or — with `null` — goes back to the automatic one. */
  const change = useMutation({
    mutationFn: async (image: (Blob & { name?: string }) | null) => {
      if (!image) sending.process();
      const assetId = image
        ? (
            await uploadAndProcess(image, {
              purpose: media.AssetPurpose.THUMBNAIL,
              ...sending.begin(),
            })
          ).id
        : "";
      return (
        await videoClient().updateVideo({ videoId: summary?.id ?? "", thumbnailAssetId: assetId })
      ).video;
    },
    onSuccess: (updated, image) => {
      if (updated) storeVideo(queryClient, videoKey, updated);
      setPicking(false);
      say(VIDEO_ANSWERS, image ? "studio.thumbnail.saved" : "studio.thumbnail.reset");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "video" })),
  });

  const captureCurrent = async () => {
    const element = picker.current?.element();
    if (!element) return;
    try {
      const frame = await captureFrame(element);
      change.mutate(Object.assign(frame, { name: "thumbnail.jpg" }));
    } catch {
      say(VIDEO_ANSWERS, "studio.thumbnail.captureFailed");
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        className="relative aspect-video w-full overflow-hidden rounded-2xl border-2 border-line bg-surface-3"
        data-testid="thumbnail-preview"
      >
        {withheld ? (
          <BeingChecked />
        ) : current ? (
          <img
            src={current}
            onError={onError}
            alt={t("studio.thumbnail.current")}
            className="size-full object-cover"
          />
        ) : (
          <p className="grid size-full place-items-center px-4 text-center text-sm font-bold text-ink-soft">
            {t("studio.thumbnail.pending")}
          </p>
        )}
        {change.isPending && <UploadVeil {...sending.state} />}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          icon={<ImagePlus className="size-4" />}
          disabled={!item}
          sending={change.isPending}
          onClick={input.open}
        >
          {t("studio.thumbnail.upload")}
        </Button>
        {/* There from the start, so that nothing moves when they can be used. */}
        <Button
          variant="secondary"
          size="sm"
          icon={<Camera className="size-4" />}
          disabled={!item?.playback}
          sending={change.isPending}
          onClick={() => setPicking(true)}
        >
          {t("studio.thumbnail.pick")}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          icon={<RotateCcw className="size-4" />}
          disabled={!item?.studio?.hasCustomThumbnail}
          sending={change.isPending}
          onClick={() => change.mutate(null)}
        >
          {t("studio.thumbnail.auto")}
        </Button>
      </div>
      {input.node}

      {item?.playback && (
        <Dialog
          open={picking}
          onOpenChange={setPicking}
          title={t("studio.thumbnail.pickTitle")}
          description={t("studio.thumbnail.pickLead")}
          className="sm:w-[min(44rem,calc(100vw-2rem))]"
          footer={
            <>
              <Button variant="ghost" onClick={() => setPicking(false)}>
                {t("actions.cancel")}
              </Button>
              <Button
                icon={<Camera className="size-4" />}
                loading={change.isPending}
                onClick={() => void captureCurrent()}
              >
                {t("studio.thumbnail.useFrame")}
              </Button>
            </>
          }
        >
          <VideoPlayer
            ref={picker}
            source={item.playback}
            readAgain={readAgain}
            className="rounded-2xl"
          />
        </Dialog>
      )}
    </div>
  );
}
