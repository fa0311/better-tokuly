import { onDemand } from "#/components/on-demand";

/**
 * Talking by voice in this browser: one session, whichever room it happens in (`@tokuly/core/voice`).
 * A feature that has such a room makes its door and hands it to `voice.enter`, after
 * `voice.mayLeaveFor` has asked about the room the person is in.
 *
 *   const active = useVoice((state) => state.active);   // the room they are in, `null` in none
 *   const voices = useVoices("hangout", id);            // who talks there, who is muted
 */

/** Which microphone and speaker talking uses. Every signed-in page holds this module: the dialog loads when it opens. */
export const DevicesDialog = onDemand(
  () => import("./devices-dialog").then((module) => module.DevicesDialog),
  "toast",
  "nothing",
);
export { type CameraChoice, chooseCamera, flipCamera, turnsCameras, useCamera } from "./camera";
export { canShareScreen } from "./screen";
export { unblockAudio, useVoice, useVoices, voice } from "./session";
