import { AndroidAudioTypePresets, AudioSession, registerGlobals } from "@livekit/react-native";
import { Room } from "livekit-client";
import { Platform } from "react-native";
import { keepTimers } from "#/platform/timers";

/**
 * The phone's side of LiveKit, for rooms and calls alike: WebRTC's globals,
 * registered the first time a connection opens (not at start-up), and the
 * system's audio session around each connection — voice chat, on headphones
 * where there are any (a Bluetooth headset once the person lets the app reach
 * it), else on the output the connection asks for.
 *
 * The phone has one microphone and one audio session: whoever opens a
 * connection takes them, and the one that held them is told to let go first
 * (a call puts the person out of an audio room, and the other way round).
 */

/** What holds the voice: a feature's connection, and how it leaves when another takes over. */
export interface VoiceHolder {
  name: string;
  letGo(): Promise<void> | void;
}

let holder: VoiceHolder | null = null;
let registered = false;

/** What each open connection holds: its pings are timers, which must outlast a pause of the app. */
const timers = new WeakMap<Room, () => void>();

/**
 * The voice for `owner`: whoever held it lets go first, and WebRTC's globals
 * (`RTCPeerConnection`, `mediaDevices`) are in place. Without a LiveKit room,
 * for what captures the microphone itself (going live).
 */
export async function takeVoice(owner: VoiceHolder): Promise<void> {
  if (holder && holder.name !== owner.name) {
    const previous = holder;
    holder = null;
    await previous.letGo();
  }
  holder = owner;
  if (!registered) {
    registerGlobals();
    registered = true;
  }
}

/** Whether a call, a room or a broadcast has the microphone and the audio session now. */
export const voiceHeld = (): boolean => holder !== null;

/** `owner` is done with the voice; nobody else's claim is touched. */
export function giveBackVoice(owner: VoiceHolder): void {
  if (holder?.name === owner.name) holder = null;
}

/**
 * A new connection for `owner`, its audio session started; whoever held the voice lets go first.
 * Without headphones the sound starts on `output`.
 */
export async function openRoom(
  owner: VoiceHolder,
  output: "speaker" | "earpiece" = "speaker",
): Promise<Room> {
  await takeVoice(owner);
  await AudioSession.configureAudio({
    android: {
      preferredOutputList: ["bluetooth", "headset", output],
      audioTypeOptions: AndroidAudioTypePresets.communication,
    },
    ios: { defaultOutput: output },
  });
  await AudioSession.startAudioSession();
  const room = new Room({ adaptiveStream: false, dynacast: false });
  timers.set(room, keepTimers());
  return room;
}

/** Lets go of a connection and, with it, the audio session. */
export async function closeRoom(room: Room): Promise<void> {
  await room.disconnect().catch(() => {});
  timers.get(room)?.();
  await stopSession().catch(() => {});
}

/**
 * The voice for `owner` that only listens (a stream with next to no delay): the sound plays as
 * music does. `false` when something else has the voice; a call or a room is not ended for it.
 */
export async function openListening(owner: VoiceHolder): Promise<boolean> {
  if (holder && holder.name !== owner.name) return false;
  await takeVoice(owner);
  await AudioSession.configureAudio({
    android: {
      preferredOutputList: ["bluetooth", "headset", "speaker"],
      audioTypeOptions: AndroidAudioTypePresets.media,
    },
    ios: { defaultOutput: "speaker" },
  });
  await AudioSession.startAudioSession();
  return true;
}

/** `owner` listens no more; the session of whoever took over is left alone. */
export async function closeListening(owner: VoiceHolder): Promise<void> {
  if (holder !== owner) return;
  holder = null;
  await stopSession().catch(() => {});
}

/**
 * Stops the audio session, and waits until it has: Android stops it later, on another thread, and
 * a start that comes before that is lost, as when a call takes over from a room.
 */
async function stopSession(): Promise<void> {
  await AudioSession.stopAudioSession();
  if (Platform.OS !== "android") return;
  for (let tries = 0; tries < 50 && (await AudioSession.getAudioOutputs()).length > 0; tries++)
    await new Promise((resolve) => setTimeout(resolve, 20));
}

/**
 * Takes the audio session again while a connection runs: the list of outputs is made when it
 * starts, so a headset the app may use only now joins it, and gets the sound first.
 */
export async function takeHeadset(): Promise<void> {
  if (!holder) return;
  await stopSession();
  await AudioSession.startAudioSession();
}
