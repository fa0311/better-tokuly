import type { Room } from "livekit-client";

/** Whether this browser can share the screen at all (phones cannot). */
export function canShareScreen(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.mediaDevices?.getDisplayMedia === "function"
  );
}

/** Shows the others a screen the person picks, or stops. The browser asks and says no by itself. */
export async function setScreen(room: Room, on: boolean): Promise<void> {
  await room.localParticipant.setScreenShareEnabled(on).catch(() => {});
}
