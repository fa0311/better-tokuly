import { VOICE_ANSWERS } from "@tokuly/core/voice/answers";
import {
  type LocalVideoTrack,
  type Room,
  Track,
  type TrackPublishOptions,
  type VideoCaptureOptions,
  VideoPresets,
} from "livekit-client";
import { create } from "zustand";
import { askPermission } from "#/components/permission";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";

/** The phone's camera while somebody talks. `front`: the one in use faces the person. */
export const useCamera = create<{ front: boolean }>(() => ({ front: true }));

/**
 * What the camera captures: 720p at 30 fps, from the camera facing the person unless they flipped
 * it. The facing mode is always explicit: on Android the default device is usually the back one.
 */
const capture = (front: boolean): VideoCaptureOptions => ({
  facingMode: front ? "user" : "environment",
  resolution: VideoPresets.h720.resolution,
});

/** How the camera is sent: in three layers, so a weak connection on the other side gets a smaller one. */
const publish = (): TrackPublishOptions => ({
  simulcast: true,
  videoSimulcastLayers: [VideoPresets.h180, VideoPresets.h360],
  videoEncoding: VideoPresets.h720.encoding,
});

const trackOf = (room: Room | null) =>
  room?.localParticipant.getTrackPublication(Track.Source.Camera)?.track as
    | LocalVideoTrack
    | undefined;

const failed = () => say(VOICE_ANSWERS, "mobile:voice.noCamera");

export const askForCamera = () =>
  askPermission("camera", {
    reason: i18n.t("voice:cameraWhy"),
    fallback: i18n.t("mobile:chat.call.withoutCamera"),
  });

/** Turns the camera off, or on again: on the front camera, whichever one was in use before. */
export async function setCamera(room: Room, on: boolean): Promise<void> {
  if (on && !(await askForCamera())) return;
  try {
    if (!on) return void (await room.localParticipant.setCameraEnabled(false));
    await room.localParticipant.setCameraEnabled(true, capture(true), publish());
    // Turned back on, the track keeps the device it had: after a flip, that is the back camera.
    if (!useCamera.getState().front) await trackOf(room)?.restartTrack(capture(true));
    useCamera.setState({ front: true });
  } catch {
    failed();
  }
}

/** The front camera or the back one. */
export async function flipCamera(room: Room | null): Promise<void> {
  const track = trackOf(room);
  if (!track) return;
  const front = !useCamera.getState().front;
  try {
    await track.restartTrack(capture(front));
    useCamera.setState({ front });
  } catch {
    failed();
  }
}
