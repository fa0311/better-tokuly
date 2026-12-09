import { Camera, Circle, ImagePlus, RefreshCcw, Square } from "lucide-react";
import { type ReactNode, type Ref, useEffect, useRef, useState } from "react";
import { Button } from "#/components/ui/button";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { cameraFailure, cameraPermission, cameraSupported } from "./stream";

/**
 * What every capture screen shares (the general camera, いまの瞬間, the POV camera): the
 * permission explanation, the shutter, the switch between cameras and the live preview, so the
 * three look and behave alike while each keeps its own screen.
 */

/** A camera's preview. `videoRef` is what a shot is taken from. */
export function LiveVideo({
  stream,
  mirror,
  videoRef,
  onLive,
  className,
  style,
  testId,
}: {
  stream: MediaStream;
  mirror: boolean;
  videoRef?: Ref<HTMLVideoElement>;
  onLive?(): void;
  className?: string;
  style?: React.CSSProperties;
  testId?: string;
}) {
  const own = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    if (own.current) own.current.srcObject = stream;
  }, [stream]);
  return (
    <video
      ref={(element) => {
        own.current = element;
        if (typeof videoRef === "function") videoRef(element);
        else if (videoRef) videoRef.current = element;
      }}
      autoPlay
      muted
      playsInline
      onPlaying={onLive}
      className={cn("object-cover", mirror && "-scale-x-100", className)}
      style={style}
      data-testid={testId}
    />
  );
}

/** The shutter: a photo, or recording (red) that turns into a stop button while it runs. */
export function ShutterButton({
  mode = "photo",
  recording = false,
  disabled,
  onPress,
  label,
  size = "md",
}: {
  mode?: "photo" | "video";
  recording?: boolean;
  disabled?: boolean;
  onPress(): void;
  label: string;
  size?: "md" | "lg";
}) {
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "pressable sticker grid shrink-0 place-items-center rounded-full disabled:opacity-40",
        size === "lg" ? "size-18" : "size-16",
        mode === "video" ? "bg-live text-white" : "bg-surface text-ink",
      )}
      data-testid="shutter"
    >
      {recording ? (
        <Square className="size-6 fill-current" />
      ) : (
        <Circle
          className={cn(size === "lg" ? "size-10" : "size-9", mode === "video" && "fill-current")}
        />
      )}
    </button>
  );
}

/** Turns to the other camera (front or back). */
export function SwitchCameraButton({
  onPress,
  disabled,
  className,
}: {
  onPress(): void;
  disabled?: boolean;
  className?: string;
}) {
  const { t } = useTranslation("media");
  return (
    <button
      type="button"
      aria-label={t("camera.flip")}
      disabled={disabled}
      onClick={onPress}
      className={cn(
        "grid size-11 place-items-center rounded-full bg-black/50 text-white disabled:opacity-40",
        className,
      )}
    >
      <RefreshCcw className="size-5" />
    </button>
  );
}

export type CameraAccess =
  /** Not known yet. */
  | "checking"
  /** Waiting for the explanation to be read and tapped. */
  | "ask"
  | "granted"
  | "denied"
  /** No camera, or no camera API in this browser. */
  | "missing";

/**
 * Whether the camera may open: at once where the browser has already allowed it, otherwise only
 * after the person taps our explanation (docs/develop/ui.md, "Permissions"). `fail` turns an
 * error of opening the camera into the state to show.
 */
export function useCameraAccess(): {
  access: CameraAccess;
  allow(): void;
  fail(error: unknown): void;
} {
  const [access, setAccess] = useState<CameraAccess>(() =>
    cameraSupported() ? "checking" : "missing",
  );
  useEffect(() => {
    if (!cameraSupported()) return;
    let cancelled = false;
    void cameraPermission().then((state) => {
      if (cancelled) return;
      setAccess(state === "granted" ? "granted" : state === "denied" ? "denied" : "ask");
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return {
    access,
    allow: () => setAccess("granted"),
    fail: (error) => setAccess(cameraFailure(error)),
  };
}

/**
 * Our explanation before the browser's prompt, and the state after a refusal: what the camera is
 * for, what works without it (`alternatives`: the library, the device's own camera), and how to
 * allow it later.
 */
export function CameraPermission({
  access,
  onAllow,
  alternatives,
  microphone = false,
  className,
}: {
  access: Exclude<CameraAccess, "granted">;
  onAllow(): void;
  alternatives?: ReactNode;
  /** Videos with sound: the microphone is asked for next. */
  microphone?: boolean;
  className?: string;
}) {
  const { t } = useTranslation("media");
  const title =
    access === "denied"
      ? t("camera.denied.title")
      : access === "missing"
        ? t("camera.noDevice")
        : t("camera.explain.title");
  return (
    <div
      className={cn("flex flex-col items-center gap-3 p-6 text-center", className)}
      data-testid="camera-permission"
      data-access={access}
    >
      <span className="sticker grid size-16 place-items-center rounded-3xl bg-sun text-[#17122b]">
        <Camera className="size-8" />
      </span>
      <p className="text-lg font-black">{title}</p>
      <p className="max-w-80 text-sm text-ink-soft">
        {access === "denied"
          ? t("camera.denied.body")
          : access === "missing"
            ? t("camera.unavailable")
            : microphone
              ? `${t("camera.explain.body")} ${t("camera.explain.microphone")}`
              : t("camera.explain.body")}
      </p>
      {access === "ask" && (
        <Button icon={<Camera className="size-4" />} onClick={onAllow} data-testid="camera-allow">
          {t("camera.allow")}
        </Button>
      )}
      {alternatives}
    </div>
  );
}

/** The library button of a capture screen's alternatives. */
export function LibraryButton({ onPress, label }: { onPress(): void; label?: string }) {
  const { t } = useTranslation("media");
  return (
    <Button variant="secondary" icon={<ImagePlus className="size-4" />} onClick={onPress}>
      {label ?? t("add.library")}
    </Button>
  );
}
