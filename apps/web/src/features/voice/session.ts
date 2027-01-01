import {
  type LeaveQuestion,
  SILENCE,
  type VoiceState,
  type Voices,
  voiceSession,
} from "@tokuly/core/voice";
import { VOICE_ANSWERS } from "@tokuly/core/voice/answers";
import type { Room } from "livekit-client";
import { create } from "zustand";
import { askPermission } from "#/components/permission";
import { audioSink, clearAudioSink, loadLiveKit, startRoomAudio } from "#/lib/livekit";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { cameraCapture, cameraPublish, setCamera, useCamera } from "./camera";
import { type AudioDevices, storeDevice, storedDevice } from "./devices";
import { setScreen } from "./screen";

/**
 * This browser's side of the voice session (`@tokuly/core/voice`): how it connects, where the
 * others' voices play, which microphone and speaker it uses, and how it asks.
 */
export const useVoice = create<VoiceState>(() => ({ active: null, exit: null }));

/** The question before leaving one room for another, while it is asked. */
export const useLeaveQuestion = create<{
  asked: (LeaveQuestion & { answer(leave: boolean): void }) | null;
}>(() => ({ asked: null }));

/** The id of the hidden element the others' voices play through (see `audioSink`). */
const SINK_ID = "voice-audio";

export const voice = voiceSession<Room>(useVoice, {
  async open() {
    const { Room, RoomEvent, Track, VideoPresets } = await loadLiveKit();
    useCamera.setState(useCamera.getInitialState());
    const room = new Room({
      // Pictures only as large as they are drawn, and none nobody looks at.
      adaptiveStream: true,
      dynacast: true,
      videoCaptureDefaults: cameraCapture(VideoPresets, true),
      publishDefaults: cameraPublish(VideoPresets),
      audioCaptureDefaults: {
        deviceId: storedDevice("audioinput"),
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      audioOutput: { deviceId: storedDevice("audiooutput") },
    });
    room.on(RoomEvent.TrackSubscribed, (track) => {
      if (track.kind === Track.Kind.Audio) audioSink(SINK_ID).appendChild(track.attach());
    });
    room.on(RoomEvent.TrackUnsubscribed, (track) => {
      for (const element of track.detach()) element.remove();
    });
    return room;
  },
  async close(room) {
    clearAudioSink(SINK_ID);
    await room.disconnect().catch(() => {});
  },
  askMicrophone: () => askPermission("microphone"),
  noMicrophone: () => say(VOICE_ANSWERS, "noMicrophone"),
  camera: setCamera,
  screen: setScreen,
  backOnline(attempt) {
    return new Promise((resolve) => {
      const offline = navigator.onLine === false;
      let offFrame = () => {};
      const done = () => {
        clearTimeout(timer);
        window.removeEventListener("online", done);
        offFrame();
        resolve();
      };
      const timer = setTimeout(done, offline ? 60_000 : Math.min(1000 * 2 ** attempt, 15_000));
      window.addEventListener("online", done);
      offFrame = realtime().onFrame((frame) => {
        if (frame.body.case === "welcome") done();
      });
    });
  },
  askToLeave(question) {
    useLeaveQuestion.getState().asked?.answer(false);
    return new Promise((resolve) => {
      const answer = (leave: boolean) => {
        useLeaveQuestion.setState({ asked: null });
        resolve(leave);
      };
      useLeaveQuestion.setState({ asked: { ...question, answer } });
    });
  },
  offerBack: (room, back) => say(VOICE_ANSWERS, "back.said", { title: room.title }, { step: back }),
});

/** Who can be heard in the room `kind` and `id` name; nobody while the person is not in it. */
export function useVoices(kind: string, id: string): Voices {
  // The connection changes in place, outside React, and the session's revision says when.
  "use no memo";
  const inside = useVoice(({ active }) =>
    active?.kind === kind && active.id === id ? active.revision : null,
  );
  return inside === null ? SILENCE : voice.voices();
}

/** After a tap: lets the browser play the others' sound. */
export async function unblockAudio(): Promise<void> {
  await startRoomAudio(voice.connection);
  voice.soundAsked();
}

/**
 * The microphones and speakers this browser offers, and the ones in use. One that names its speakers and cannot
 * play a call on another offers none.
 */
export async function listAudioDevices(): Promise<AudioDevices> {
  const { Room, supportsAudioOutputSelection } = await loadLiveKit();
  const [microphones, speakers] = await Promise.all([
    Room.getLocalDevices("audioinput", false).catch(() => []),
    supportsAudioOutputSelection()
      ? Room.getLocalDevices("audiooutput", false).catch(() => [])
      : ([] as MediaDeviceInfo[]),
  ]);
  const used = (kind: "audioinput" | "audiooutput") =>
    voice.connection()?.getActiveDevice(kind) ?? storedDevice(kind) ?? "default";
  return {
    microphones,
    speakers,
    microphoneId: used("audioinput"),
    speakerId: used("audiooutput"),
  };
}

/** Switches the microphone or the speaker, now and from here on. */
export async function chooseAudioDevice(
  kind: "audioinput" | "audiooutput",
  deviceId: string,
): Promise<void> {
  storeDevice(kind, deviceId);
  try {
    await voice.connection()?.switchActiveDevice(kind, deviceId);
  } catch {
    say(VOICE_ANSWERS, "deviceFailed");
  }
}
