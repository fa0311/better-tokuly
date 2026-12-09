import type { Facing } from "./rules";

/**
 * The browser's camera, for every capture screen (the general camera, いまの瞬間, the POV
 * camera): opening it, letting it go, zoom and light where the device offers them, and taking
 * the frame on screen as a picture.
 */

export function cameraSupported(): boolean {
  return typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
}

/**
 * What the browser says of the camera permission without asking: `granted` opens the camera at
 * once, `denied` is a state to explain, `prompt` waits for our explanation first. Browsers that
 * cannot tell answer `prompt`.
 */
export async function cameraPermission(): Promise<PermissionState> {
  try {
    const status = await navigator.permissions.query({ name: "camera" as PermissionName });
    return status.state;
  } catch {
    return "prompt";
  }
}

/** Opens the camera facing `facing`; with `audio`, the microphone too where it is allowed. */
export async function openCamera(
  facing: Facing,
  { audio = false }: { audio?: boolean } = {},
): Promise<MediaStream> {
  const video: MediaTrackConstraints = {
    facingMode: { ideal: facing },
    width: { ideal: 1920 },
    height: { ideal: 1440 },
  };
  if (!audio) return navigator.mediaDevices.getUserMedia({ video, audio: false });
  try {
    return await navigator.mediaDevices.getUserMedia({ video, audio: true });
  } catch {
    // No microphone (or it was refused): photos and silent videos still work.
    return navigator.mediaDevices.getUserMedia({ video, audio: false });
  }
}

export function stopStream(stream: MediaStream | null | undefined): void {
  for (const track of stream?.getTracks() ?? []) track.stop();
}

/** Why a camera did not open: refused by the person or the browser, or there is none. */
export function cameraFailure(error: unknown): "denied" | "missing" {
  const name = error instanceof DOMException ? error.name : "";
  return name === "NotFoundError" || name === "OverconstrainedError" || name === "NotReadableError"
    ? "missing"
    : "denied";
}

interface ZoomRange {
  min: number;
  max: number;
  step: number;
}

/** The zoom the camera does itself (most phones in Chrome), or null where the browser has none. */
export function opticalZoom(stream: MediaStream | null): ZoomRange | null {
  const track = stream?.getVideoTracks()[0];
  const capabilities = track?.getCapabilities?.() as
    | (MediaTrackCapabilities & { zoom?: ZoomRange })
    | undefined;
  const zoom = capabilities?.zoom;
  return zoom && zoom.max > zoom.min ? zoom : null;
}

/** Sets the camera's own zoom. */
export async function applyZoom(stream: MediaStream, zoom: number): Promise<void> {
  const track = stream.getVideoTracks()[0];
  await track?.applyConstraints({ advanced: [{ zoom } as MediaTrackConstraintSet] });
}

/** Whether the camera has a light the page can switch (the back camera of most Android phones). */
export function hasTorch(stream: MediaStream | null): boolean {
  const track = stream?.getVideoTracks()[0];
  const capabilities = track?.getCapabilities?.() as
    | (MediaTrackCapabilities & { torch?: boolean })
    | undefined;
  return Boolean(capabilities?.torch);
}

export async function applyTorch(stream: MediaStream, on: boolean): Promise<void> {
  const track = stream.getVideoTracks()[0];
  await track?.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] });
}

/** The longest edge of a picture taken: the media server makes the renditions. */
const MAX_EDGE = 2048;

export interface Framing {
  /** Mirrored like the preview (a selfie). */
  mirror: boolean;
  /** Width / height of what is kept, from the centre; default: the whole frame. */
  aspect?: number;
  /** Zoom done by cropping (where the camera has no zoom of its own); 1 keeps the frame. */
  digitalZoom?: number;
  /** The longest edge drawn. */
  maxEdge?: number;
}

/** The part of the video frame `framing` keeps, in video pixels. */
export function cropOf(
  width: number,
  height: number,
  { aspect, digitalZoom = 1 }: Pick<Framing, "aspect" | "digitalZoom">,
): { x: number; y: number; width: number; height: number } {
  let cropWidth = width;
  let cropHeight = height;
  if (aspect) {
    if (width / height > aspect) cropWidth = height * aspect;
    else cropHeight = width / aspect;
  }
  cropWidth /= digitalZoom;
  cropHeight /= digitalZoom;
  return {
    x: (width - cropWidth) / 2,
    y: (height - cropHeight) / 2,
    width: cropWidth,
    height: cropHeight,
  };
}

/** Draws the frame the video shows now, as `framing` keeps it, onto `canvas` (sized to fit). */
export function drawFrame(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement,
  framing: Framing,
): boolean {
  const region = cropOf(video.videoWidth, video.videoHeight, framing);
  const scale = Math.min(
    1,
    (framing.maxEdge ?? MAX_EDGE) / Math.max(region.width, region.height, 1),
  );
  const width = Math.round(region.width * scale);
  const height = Math.round(region.height * scale);
  if (!width || !height) return false;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return false;
  context.setTransform(1, 0, 0, 1, 0, 0);
  if (framing.mirror) {
    context.translate(width, 0);
    context.scale(-1, 1);
  }
  context.drawImage(video, region.x, region.y, region.width, region.height, 0, 0, width, height);
  return true;
}

/** The frame the video shows now, as a JPEG. */
export function snap(video: HTMLVideoElement, framing: Framing | boolean): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  const options = typeof framing === "boolean" ? { mirror: framing } : framing;
  if (!drawFrame(video, canvas, options)) return Promise.resolve(null);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
}

/** A MIME type this browser records video in (Safari only writes MP4). */
export function videoRecordingType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
    "video/mp4;codecs=avc1,mp4a",
    "video/mp4",
  ].find((type) => MediaRecorder.isTypeSupported(type));
}

/** The file extension of a recorded MIME type. */
export function extensionOfType(type: string): string {
  return type.includes("mp4") ? "mp4" : type.includes("ogg") ? "ogg" : "webm";
}
