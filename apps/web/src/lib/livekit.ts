import type { Room } from "livekit-client";
import { loadNow } from "./load-module";

/**
 * What holding a LiveKit room for the whole app takes: the client loaded on
 * first use, the hidden element voices play through, and the tap that lets
 * the browser play sound.
 */

/**
 * The LiveKit client, loaded the first time a call or a room needs it: it is
 * large. Rejects when its code does not arrive (`loadNow`).
 */
export function loadLiveKit(): Promise<typeof import("livekit-client")> {
  return loadNow(() => import("livekit-client"));
}

/**
 * The hidden element with `id` that remote voices play through, created on
 * first use. It lives outside React, so moving around the app never
 * interrupts them.
 */
export function audioSink(id: string): HTMLElement {
  let element = document.getElementById(id);
  if (!element) {
    element = document.createElement("div");
    element.id = id;
    element.hidden = true;
    document.body.appendChild(element);
  }
  return element;
}

/** Silences and empties the element `audioSink(id)` made, if there is one. */
export function clearAudioSink(id: string): void {
  document.getElementById(id)?.replaceChildren();
}

/**
 * After a tap: lets the browser play the room's sound. `room` is read again
 * afterwards (the session may have changed meanwhile). Resolves to whether
 * playback is still blocked.
 */
export async function startRoomAudio(room: () => Room | null): Promise<boolean> {
  await room()
    ?.startAudio()
    .catch(() => {});
  const current = room();
  return current ? !current.canPlaybackAudio : false;
}
