import { useRouter } from "@tanstack/react-router";
import { scannedFriendPath } from "@tokuly/core/friends";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "#/components/ui/dialog";
import { Spinner } from "#/components/ui/spinner";
import {
  CameraPermission,
  LiveVideo,
  openCamera,
  stopStream,
  useCameraAccess,
} from "#/features/media";
import { useTranslation } from "#/lib/use-translation";
import { type QrReader, qrReader } from "./qr-reader";

/** How often the frame on screen is read. */
const EVERY_MS = 250;

/**
 * Reads a friend's QR code with the back camera, as the app's scanner does: an invite or a
 * profile of this site opens its page; any other code is refused with a sentence and never
 * opened.
 */
export function ScanDialog({
  open,
  onClose,
  reader = qrReader,
}: {
  open: boolean;
  onClose(): void;
  /** The QR code reader; tests hand in their own. */
  reader?: () => Promise<QrReader>;
}) {
  const { t } = useTranslation("friends");
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={t("scan.title")}
      description={t("scan.lead")}
    >
      {open && <Scanner reader={reader} />}
    </Dialog>
  );
}

/** The camera and its reading, inside the dialog. */
export function Scanner({ reader }: { reader: () => Promise<QrReader> }) {
  const { t } = useTranslation("friends");
  const router = useRouter();
  const video = useRef<HTMLVideoElement | null>(null);
  const { access, allow, fail } = useCameraAccess();
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [live, setLive] = useState(false);
  const [refused, setRefused] = useState(false);
  const [unreadable, setUnreadable] = useState(false);

  // The back camera opens once the browser allows it, after our explanation where it has not yet.
  useEffect(() => {
    if (access !== "granted") return;
    let cancelled = false;
    let opened: MediaStream | undefined;
    openCamera("environment").then(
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

  // Reads the frame on screen until a code of this site is found; that one opens, once.
  useEffect(() => {
    if (!live) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    void reader().then(
      (read) => {
        const next = async () => {
          if (stopped) return;
          const frame = video.current;
          const values = frame ? await read(frame).catch(() => []) : [];
          if (stopped) return;
          for (const value of values) {
            const path = scannedFriendPath(value, window.location.origin);
            if (path) {
              stopped = true;
              void router.navigate({ href: path });
              return;
            }
          }
          if (values.length > 0) setRefused(true);
          timer = setTimeout(() => void next(), EVERY_MS);
        };
        void next();
      },
      () => !stopped && setUnreadable(true),
    );
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [live]);

  if (access === "ask" || access === "denied" || access === "missing")
    return <CameraPermission access={access} onAllow={allow} />;
  if (unreadable)
    return (
      <p role="alert" className="py-6 text-center text-sm font-bold text-ink-soft">
        {t("scan.unsupported")}
      </p>
    );
  return (
    <div className="flex flex-col items-center gap-4" data-testid="scan-friend">
      <div className="relative aspect-square w-full max-w-80 overflow-hidden rounded-3xl bg-black">
        {stream ? (
          <LiveVideo
            stream={stream}
            mirror={false}
            videoRef={video}
            onLive={() => setLive(true)}
            className="size-full object-cover"
            testId="scan-preview"
          />
        ) : (
          <span className="grid size-full place-items-center">
            <Spinner />
          </span>
        )}
        <span aria-hidden className="absolute inset-[15%] rounded-2xl border-4 border-white/90" />
      </div>
      {refused && (
        <p
          role="alert"
          data-testid="scan-refused"
          className="rounded-full bg-danger px-4 py-2 text-center text-sm font-black text-white"
        >
          {t("scan.refused")}
        </p>
      )}
    </div>
  );
}
