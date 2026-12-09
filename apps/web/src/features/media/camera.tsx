import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { durationLimit } from "@tokuly/core/errors";
import { usePinch } from "@use-gesture/react";
import { Camera, Flashlight, FlashlightOff, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { cn } from "#/lib/cn";
import { useBackToClose } from "#/lib/overlay-history";
import { useTranslation } from "#/lib/use-translation";
import {
  CameraPermission,
  LibraryButton,
  LiveVideo,
  ShutterButton,
  SwitchCameraButton,
  useCameraAccess,
} from "./camera-parts";
import type { Facing, MediaRules } from "./rules";
import {
  applyTorch,
  applyZoom,
  drawFrame,
  extensionOfType,
  hasTorch,
  openCamera,
  opticalZoom,
  snap,
  stopStream,
  videoRecordingType,
} from "./stream";

/** Zoom done by cropping, where the camera has none of its own. */
const DIGITAL_ZOOM = { min: 1, max: 4, step: 0.01 };
/** The levels offered as buttons, like a phone's lenses: those within the camera's range. */
const ZOOM_STOPS = [0.5, 1, 2, 3, 5];
/** Frames a second of a recording drawn through a canvas (framed, zoomed or mirrored). */
const CANVAS_FPS = 30;

export interface GeneralCameraProps {
  open: boolean;
  onOpenChange(open: boolean): void;
  rules: MediaRules;
  /** What was taken: a photo (JPEG) or a video. The camera closes itself. */
  onCaptured(file: File): void;
  /** The device's own camera (a file input with `capture`), where the page cannot use it. */
  onSystemCamera(): void;
  onLibrary(): void;
}

/**
 * The general camera of every surface except いまの瞬間 and the POV camera: photo and video
 * (where the surface takes video), front and back, the light where the device has one, zoom (the
 * camera's own where the browser offers it, by cropping otherwise; pinch, or the level buttons),
 * the surface's frame and its longest video. It runs in the page; the permission explanation
 * comes before the browser's prompt, and where the page cannot use the camera it offers the
 * device's own camera and the library instead.
 */
export function GeneralCamera(props: GeneralCameraProps) {
  const { t } = useTranslation("media");
  const { open, onOpenChange } = props;
  useBackToClose(open, () => onOpenChange(false));
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      <BaseDialog.Portal>
        <BaseDialog.Popup
          className="fixed inset-0 z-[60] flex flex-col bg-black text-white outline-none transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"
          data-testid="general-camera"
        >
          <BaseDialog.Title className="sr-only">{t("camera.title")}</BaseDialog.Title>
          {open && <CameraBody {...props} />}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

function CameraBody({
  rules,
  onOpenChange,
  onCaptured,
  onSystemCamera,
  onLibrary,
}: GeneralCameraProps) {
  const { t, i18n } = useTranslation("media");
  const { access, allow, fail } = useCameraAccess();
  const canVideo = rules.kinds.includes("video") && typeof MediaRecorder !== "undefined";
  const canPhoto = rules.kinds.includes("image");
  const [mode, setMode] = useState<"photo" | "video">(canPhoto ? "photo" : "video");
  const [facing, setFacing] = useState<Facing>(rules.facing ?? "environment");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [live, setLive] = useState(false);
  const [videoAspect, setVideoAspect] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [torch, setTorch] = useState(false);
  const [recordingSince, setRecordingSince] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const video = useRef<HTMLVideoElement | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const drawing = useRef(0);
  const close = () => onOpenChange(false);
  const recording = recordingSince !== null;
  const limit = rules.maxVideoSeconds;

  // The camera runs while the screen is open, and is let go with it. A video asks for sound.
  useEffect(() => {
    if (access !== "granted") return;
    let cancelled = false;
    let current: MediaStream | null = null;
    openCamera(facing, { audio: mode === "video" }).then(
      (opened) => {
        current = opened;
        if (cancelled) return stopStream(opened);
        setStream(opened);
      },
      (error) => !cancelled && fail(error),
    );
    return () => {
      cancelled = true;
      stopStream(current);
      setStream(null);
      setLive(false);
      setTorch(false);
      setZoom(1);
    };
  }, [access, facing, mode]);

  const optical = opticalZoom(stream);
  const range = optical ? { ...optical, max: Math.min(optical.max, 10) } : DIGITAL_ZOOM;
  const digitalZoom = optical ? 1 : zoom;
  const setZoomTo = (next: number) => {
    const clamped = Math.min(range.max, Math.max(range.min, next));
    setZoom(clamped);
    if (optical && stream) void applyZoom(stream, clamped).catch(() => {});
  };
  // The camera's own zoom starts where the camera does (1, or its widest lens).
  useEffect(() => {
    if (optical) setZoom(Math.max(optical.min, Math.min(1, optical.max)));
  }, [stream]);

  usePinch(
    ({ offset: [scale] }) => {
      setZoomTo(scale);
    },
    {
      target: stage,
      scaleBounds: { min: range.min, max: range.max },
      from: () => [zoom, 0],
      eventOptions: { passive: false },
    },
  );

  useEffect(() => {
    if (recordingSince === null) return;
    const timer = setInterval(() => {
      const seconds = (Date.now() - recordingSince) / 1000;
      setElapsed(seconds);
      if (limit && seconds >= limit) recorder.current?.stop();
    }, 200);
    return () => clearInterval(timer);
  }, [recordingSince, limit]);

  // A recording in progress is dropped with the screen.
  useEffect(
    () => () => {
      cancelAnimationFrame(drawing.current);
      const running = recorder.current;
      if (running) {
        running.ondataavailable = null;
        running.onstop = null;
        if (running.state !== "inactive") running.stop();
      }
    },
    [],
  );

  const mirror = facing === "user";
  const framing = { mirror, aspect: rules.aspect, digitalZoom };
  const frameAspect = rules.aspect ?? videoAspect ?? 3 / 4;

  const takePhoto = async () => {
    if (!video.current) return;
    const blob = await snap(video.current, framing);
    if (!blob) {
      toast.error(t("camera.captureFailed"));
      return;
    }
    onCaptured(new File([blob], `photo-${Date.now()}.jpg`, { type: "image/jpeg" }));
    close();
  };

  const startVideo = () => {
    const source = video.current;
    if (!stream || !source) return;
    const type = videoRecordingType();
    // Framed, zoomed by cropping or mirrored: recorded as it is drawn, so the video is what was seen.
    let recorded = stream;
    if (rules.aspect || digitalZoom > 1 || mirror) {
      const canvas = document.createElement("canvas");
      const draw = () => {
        drawFrame(source, canvas, { ...framing, maxEdge: 1280 });
        drawing.current = requestAnimationFrame(draw);
      };
      draw();
      recorded = new MediaStream([
        ...canvas.captureStream(CANVAS_FPS).getVideoTracks(),
        ...stream.getAudioTracks(),
      ]);
    }
    const chunks: Blob[] = [];
    const session = new MediaRecorder(recorded, type ? { mimeType: type } : undefined);
    session.ondataavailable = (event) => event.data.size > 0 && chunks.push(event.data);
    session.onstop = () => {
      cancelAnimationFrame(drawing.current);
      if (recorded !== stream) for (const track of recorded.getVideoTracks()) track.stop();
      recorder.current = null;
      setRecordingSince(null);
      setElapsed(0);
      const kind = session.mimeType || type || "video/webm";
      if (chunks.length === 0) {
        toast.error(t("camera.captureFailed"));
        return;
      }
      onCaptured(
        new File(chunks, `video-${Date.now()}.${extensionOfType(kind)}`, {
          type: kind.split(";")[0],
        }),
      );
      close();
    };
    recorder.current = session;
    session.start(250);
    setRecordingSince(Date.now());
  };

  const toggleTorch = () => {
    if (!stream) return;
    const next = !torch;
    setTorch(next);
    void applyTorch(stream, next).catch(() => setTorch(!next));
  };

  if (access !== "granted") {
    return (
      <div className="flex flex-1 flex-col">
        <CloseBar onClose={close} />
        {access === "checking" ? (
          <div className="flex-1" />
        ) : (
          <CameraPermission
            access={access}
            onAllow={allow}
            microphone={canVideo}
            className="my-auto text-white [&_p]:text-white/80"
            alternatives={
              access !== "ask" && (
                <div className="flex flex-wrap justify-center gap-2">
                  <Button
                    variant="secondary"
                    icon={<Camera className="size-4" />}
                    onClick={() => {
                      close();
                      onSystemCamera();
                    }}
                  >
                    {t("camera.system")}
                  </Button>
                  <LibraryButton
                    onPress={() => {
                      close();
                      onLibrary();
                    }}
                  />
                </div>
              )
            }
          />
        )}
      </div>
    );
  }

  const stops = ZOOM_STOPS.filter((stop) => stop >= range.min - 0.01 && stop <= range.max + 0.01);
  return (
    <div className="flex min-h-0 flex-1 flex-col pt-safe pb-safe">
      <CloseBar onClose={close}>
        {recording && (
          <span
            className="flex items-center gap-1.5 rounded-full bg-live px-3 py-1 text-xs font-black tabular-nums"
            role="timer"
          >
            <span className="size-2 animate-pulse rounded-full bg-white" />
            {limit
              ? t("camera.recording", {
                  time: clock(elapsed),
                  limit: clock(limit),
                })
              : clock(elapsed)}
          </span>
        )}
        {hasTorch(stream) && (
          <button
            type="button"
            aria-label={torch ? t("camera.torchOff") : t("camera.torchOn")}
            aria-pressed={torch}
            onClick={toggleTorch}
            className="grid size-11 place-items-center rounded-full bg-black/50"
          >
            {torch ? <Flashlight className="size-5" /> : <FlashlightOff className="size-5" />}
          </button>
        )}
      </CloseBar>

      <div className="relative grid min-h-0 flex-1 place-items-center px-2">
        <div
          ref={stage}
          // Pinching zooms the camera, never the page; dragging never closes anything.
          className="relative max-h-full w-full touch-none overflow-hidden rounded-3xl bg-black"
          style={{
            aspectRatio: String(frameAspect),
            maxWidth: `calc((100dvh - 15rem) * ${frameAspect})`,
          }}
        >
          {stream && (
            <LiveVideo
              stream={stream}
              mirror={mirror}
              videoRef={video}
              onLive={() => {
                setLive(true);
                const element = video.current;
                if (element?.videoWidth) setVideoAspect(element.videoWidth / element.videoHeight);
              }}
              className="absolute inset-0 size-full origin-center"
              style={digitalZoom > 1 ? { scale: String(digitalZoom) } : undefined}
              testId="camera-preview"
            />
          )}
          {limit && mode === "video" && !recording && (
            <span className="glass absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-xs font-black text-ink">
              {t("camera.limit", { limit: durationLimit(i18n, limit) })}
            </span>
          )}
        </div>
      </div>

      <fieldset
        aria-label={t("camera.zoom")}
        className="mx-auto mt-3 flex items-center gap-1 rounded-full bg-white/10 p-1"
      >
        {stops.map((stop) => {
          const next = stops.find((candidate) => candidate > stop) ?? Number.POSITIVE_INFINITY;
          const active = zoom >= stop - 0.01 && zoom < next - 0.01;
          return (
            <button
              key={stop}
              type="button"
              aria-pressed={active}
              aria-label={t("camera.zoomLevel", { zoom: stop })}
              onClick={() => setZoomTo(stop)}
              className={cn(
                "grid h-9 min-w-11 place-items-center rounded-full px-2 text-xs font-black tabular-nums",
                active ? "bg-white text-black" : "text-white",
              )}
            >
              {active ? `${zoom.toFixed(zoom < 10 ? 1 : 0)}×` : `${stop}×`}
            </button>
          );
        })}
      </fieldset>

      <div className="mt-3 flex items-center justify-between px-6 pb-4">
        <span className="size-11" aria-hidden />
        <ShutterButton
          size="lg"
          mode={mode}
          recording={recording}
          disabled={!live}
          label={
            mode === "photo" ? t("camera.shoot") : recording ? t("camera.stop") : t("camera.record")
          }
          onPress={() =>
            mode === "photo"
              ? void takePhoto()
              : recording
                ? recorder.current?.stop()
                : startVideo()
          }
        />
        <SwitchCameraButton
          disabled={recording}
          onPress={() => setFacing((current) => (current === "user" ? "environment" : "user"))}
        />
      </div>
      {canPhoto && canVideo && (
        <div
          role="radiogroup"
          aria-label={t("camera.mode")}
          className="mx-auto mb-3 flex gap-1 rounded-full bg-white/10 p-1"
        >
          {(["photo", "video"] as const).map((value) => (
            // biome-ignore lint/a11y/useSemanticElements: a segmented control, not a form field.
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={mode === value}
              disabled={recording}
              onClick={() => setMode(value)}
              className={cn(
                "h-9 rounded-full px-4 text-sm font-black",
                mode === value ? "bg-white text-black" : "text-white",
              )}
            >
              {t(value === "photo" ? "camera.photo" : "camera.video")}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function CloseBar({ onClose, children }: { onClose(): void; children?: React.ReactNode }) {
  const { t } = useTranslation("media");
  return (
    <div className="flex items-center justify-between gap-2 px-3 py-2">
      <button
        type="button"
        aria-label={t("camera.close")}
        onClick={onClose}
        className="grid size-11 place-items-center rounded-full bg-black/50"
      >
        <X className="size-6" />
      </button>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

/** m:ss */
function clock(seconds: number): string {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}
