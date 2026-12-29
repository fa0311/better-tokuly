import { cameraQuestion } from "@tokuly/core/voice";
import { VOICE_ANSWERS } from "@tokuly/core/voice/answers";
import type {
  LocalVideoTrack,
  Room,
  Track,
  TrackPublishOptions,
  VideoCaptureOptions,
  VideoPresets,
} from "livekit-client";
import { create } from "zustand";
import { askPermission } from "#/components/permission";
import i18n from "#/lib/i18n";
import { loadLiveKit } from "#/lib/livekit";
import { say } from "#/lib/say";

export interface CameraChoice {
  deviceId: string;
  /** Empty when the browser does not say (before a permission, in some browsers). */
  label: string;
}

/** The camera of this browser while somebody talks. */
export const useCamera = create<{
  /** The camera in use faces the person: only then is the self-view mirrored. */
  front: boolean;
  /** The cameras of this device, once the camera is on; switching is offered when there are two or more. */
  cameras: CameraChoice[];
  /** The device of the camera in use (`deviceId`), empty until known. */
  cameraId: string;
}>(() => ({ front: true, cameras: [], cameraId: "" }));

/**
 * What the camera captures: 720p at 30 fps, from the camera facing the person unless they turned
 * it around. The facing mode is always explicit: the browser's default is often the back camera.
 */
export function cameraCapture(presets: typeof VideoPresets, front: boolean): VideoCaptureOptions {
  return {
    facingMode: front ? "user" : "environment",
    resolution: presets.h720.resolution,
  };
}

/** How the camera is sent: in three layers, so a weak connection on the other side gets a smaller one. */
export function cameraPublish(presets: typeof VideoPresets): TrackPublishOptions {
  return {
    simulcast: true,
    videoSimulcastLayers: [presets.h180, presets.h360],
    videoEncoding: presets.h720.encoding,
  };
}

/**
 * Whether a camera faces the person, from what the browser says of its track. A computer's
 * webcam usually says nothing, and faces the person; a phone says, and otherwise `assumed` (what
 * was asked for) stands.
 */
export function facesThePerson(facingMode: string | undefined, assumed = true): boolean {
  return facingMode ? facingMode === "user" : assumed;
}

/** Whether this device is a phone (or a tablet): its cameras are turned around, not picked from a list. */
export function turnsCameras(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
}

const trackOf = (room: Room | null) =>
  room?.localParticipant.getTrackPublication("camera" as Track.Source)?.track as
    | LocalVideoTrack
    | undefined;

const failed = () => say(VOICE_ANSWERS, "noCamera");

/** Notes which camera is in use, and which cameras the device has, after the camera changed. */
async function note(room: Room, assumedFront: boolean): Promise<void> {
  const settings = trackOf(room)?.mediaStreamTrack.getSettings();
  const devices = await navigator.mediaDevices?.enumerateDevices?.().catch(() => []);
  useCamera.setState({
    front: facesThePerson(settings?.facingMode, assumedFront),
    cameraId: settings?.deviceId ?? "",
    cameras: (devices ?? [])
      .filter((device) => device.kind === "videoinput" && device.deviceId)
      .map((device) => ({ deviceId: device.deviceId, label: device.label })),
  });
}

/** Turns the camera on, after our question, or off. */
export async function setCamera(room: Room, on: boolean): Promise<void> {
  if (on && !(await askPermission("camera", cameraQuestion(i18n.t)))) return;
  try {
    await room.localParticipant.setCameraEnabled(on);
    if (on) await note(room, useCamera.getState().front);
  } catch {
    failed();
  }
}

/** On a phone: the camera facing the person, or the one facing away. */
export async function flipCamera(room: Room | null): Promise<void> {
  const track = trackOf(room);
  if (!room || !track) return;
  const { VideoPresets } = await loadLiveKit();
  const front = !useCamera.getState().front;
  try {
    await track.restartTrack(cameraCapture(VideoPresets, front));
    await note(room, front);
  } catch {
    failed();
  }
}

/** On a computer: one camera of the list. */
export async function chooseCamera(room: Room | null, deviceId: string): Promise<void> {
  try {
    await room?.switchActiveDevice("videoinput", deviceId, true);
    if (room) await note(room, true);
  } catch {
    failed();
  }
}
