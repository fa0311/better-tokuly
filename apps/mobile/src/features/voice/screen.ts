import { VOICE_ANSWERS } from "@tokuly/core/voice/answers";
import type { LocalTrack, Room } from "livekit-client";
import { Platform } from "react-native";
import { say } from "#/lib/say";

/**
 * Android captures the screen while a service of the app runs (`app.config.ts`). iOS would need an
 * extension of its own beside the app, which there is none of yet.
 */
export const canShareScreen = (): boolean => Platform.OS === "android";

/** The person is being asked, or the answer is on its way: one question at a time. */
let asking = false;
/** What records the screen now, from the person's yes until sharing or the connection ends. */
let recorded: LocalTrack[] = [];
/** The connections that are over: a yes that comes after shows nobody anything. */
const over = new WeakSet<Room>();

/** Whatever records the screen stops with the connection. */
export function endScreen(room: Room): void {
  over.add(room);
  stop();
}

function stop(): void {
  for (const track of recorded) track.stop();
  recorded = [];
}

/** Shows the phone's screen to the others, once the person said yes to the system; or stops. */
export async function setScreen(room: Room, on: boolean): Promise<void> {
  if (asking) return;
  const me = room.localParticipant;
  asking = true;
  try {
    if (!on) await me.setScreenShareEnabled(false);
    else {
      recorded = await me.createScreenTracks();
      if (over.has(room)) stop();
      else await Promise.all(recorded.map((track) => me.publishTrack(track)));
    }
  } catch (error) {
    stop();
    // The person said no to the system's question, or nobody is there any more: nothing to tell them.
    const no = `${(error as Error).name} ${(error as Error).message}`.includes("NotAllowedError");
    if (!no && !over.has(room)) say(VOICE_ANSWERS, "mobile:voice.noScreen");
  } finally {
    asking = false;
  }
}
