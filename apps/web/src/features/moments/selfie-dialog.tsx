import { moments } from "@tokuly/api";
import { realmojiGlyph } from "@tokuly/core/moments";
import { ImagePlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import {
  CameraPermission,
  LiveVideo,
  openCamera,
  ShutterButton,
  snap,
  stopStream,
  useCameraAccess,
  useFilePicker,
} from "#/features/media";
import { useTranslation } from "#/lib/use-translation";
import { faceKey } from "./faces";

/**
 * Takes one selfie for a selfie reaction: the front camera, or a picture picked
 * where there is none. `onShot` gets the picture; the dialog closes itself.
 */
export function SelfieDialog({
  emoji,
  onShot,
  onClose,
}: {
  emoji: moments.RealmojiEmoji | null;
  onShot(picture: File): void;
  onClose(): void;
}) {
  const { t } = useTranslation("moments");
  const face = emoji === null ? "" : `${realmojiGlyph(emoji)} ${t(faceKey(emoji))}`;
  return (
    <Dialog
      open={emoji !== null}
      onOpenChange={(open) => !open && onClose()}
      title={t("selfie.title")}
      description={
        emoji === moments.RealmojiEmoji.INSTANT
          ? t("selfie.leadInstant")
          : t("selfie.lead", { face })
      }
    >
      {emoji !== null && (
        <Selfie
          onShot={(picture) => {
            onShot(picture);
            onClose();
          }}
        />
      )}
    </Dialog>
  );
}

function Selfie({ onShot }: { onShot(picture: File): void }) {
  const { t } = useTranslation("moments");
  const video = useRef<HTMLVideoElement | null>(null);
  const { access, allow, fail } = useCameraAccess();
  const picker = useFilePicker({
    accept: "image/*",
    capture: "user",
    onPick: ([file]) => file?.type.startsWith("image/") && onShot(file),
    testId: "selfie-pick",
  });
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [live, setLive] = useState(false);

  // The front camera opens once the browser allows it, after our explanation where it has not yet.
  useEffect(() => {
    if (access !== "granted") return;
    let cancelled = false;
    let opened: MediaStream | undefined;
    openCamera("user").then(
      (next) => {
        opened = next;
        if (cancelled) return stopStream(next);
        setStream(next);
      },
      (error) => !cancelled && fail(error),
    );
    return () => {
      cancelled = true;
      stopStream(opened);
    };
  }, [access]);

  const shoot = async () => {
    if (!video.current) return;
    const blob = await snap(video.current, true);
    if (blob) onShot(new File([blob], `realmoji-${Date.now()}.jpg`, { type: "image/jpeg" }));
  };

  const pickButton = (
    <Button variant="secondary" icon={<ImagePlus className="size-4" />} onClick={picker.open}>
      {t("selfie.pick")}
    </Button>
  );
  return (
    <div className="flex flex-col items-center gap-4">
      {access === "ask" || access === "denied" || access === "missing" ? (
        <CameraPermission access={access} onAllow={allow} alternatives={pickButton} />
      ) : !stream ? (
        <div className="flex aspect-square w-full max-w-72 flex-col items-center justify-center gap-3 rounded-full bg-surface-2 p-6 text-center">
          {pickButton}
        </div>
      ) : (
        <LiveVideo
          stream={stream}
          mirror
          videoRef={video}
          onLive={() => setLive(true)}
          className="aspect-square w-full max-w-72 rounded-full border-[3px] border-ink"
          testId="selfie-preview"
        />
      )}
      {stream && (
        <ShutterButton onPress={() => void shoot()} disabled={!live} label={t("selfie.shoot")} />
      )}
      {picker.node}
    </div>
  );
}
