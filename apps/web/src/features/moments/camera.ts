/**
 * The cameras of the browser for a moment: the back and the front at once
 * where the device can run both (most laptops with two cameras, some
 * phones), otherwise one after the other through the same camera. Opening,
 * letting go and taking a picture are the shared camera's (`#/features/media`).
 */
import { type Facing, openCamera, stopStream } from "#/features/media";

export type Rig =
  | { kind: "dual"; back: MediaStream; front: MediaStream }
  | { kind: "single"; stream: MediaStream; facing: Facing }
  | { kind: "unavailable" };

export function stopRig(rig: Rig | null): void {
  if (rig?.kind === "dual") {
    stopStream(rig.back);
    stopStream(rig.front);
  } else if (rig?.kind === "single") stopStream(rig.stream);
}

const deviceOf = (stream: MediaStream) => stream.getVideoTracks()[0]?.getSettings().deviceId;
const alive = (stream: MediaStream) =>
  stream.getVideoTracks().every((track) => track.readyState === "live");

/**
 * Opens the back camera and, when there is a second one, the front one next
 * to it. A phone that stops one camera to start the other (or hands out
 * the same camera twice) gets one camera, switched between the two shots.
 */
export async function openRig(): Promise<Rig> {
  if (!navigator.mediaDevices?.getUserMedia) return { kind: "unavailable" };
  let back: MediaStream;
  try {
    back = await openCamera("environment", { still: true });
  } catch {
    return { kind: "unavailable" };
  }
  const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
  if (devices.filter((device) => device.kind === "videoinput").length > 1) {
    try {
      const front = await openCamera("user", { still: true });
      await new Promise((resolve) => setTimeout(resolve, 300));
      if (deviceOf(front) !== deviceOf(back) && alive(back) && alive(front))
        return { kind: "dual", back, front };
      stopStream(front);
      if (!alive(back)) {
        stopStream(back);
        back = await openCamera("environment", { still: true });
      }
    } catch {
      // One camera at a time, then.
    }
  }
  return { kind: "single", stream: back, facing: "environment" };
}
