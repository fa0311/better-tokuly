import {
  SILENCE,
  type Voice,
  type VoiceState,
  type Voices,
  voiceSession,
} from "@tokuly/core/voice";
import { VOICE_ANSWERS } from "@tokuly/core/voice/answers";
import type { Room } from "livekit-client";
import { create } from "zustand";
import { confirm } from "#/components/confirm";
import { askPermission } from "#/components/permission";
import i18n from "#/lib/i18n";
import { closeRoom, openRoom } from "#/lib/livekit";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { startRoute } from "./audio-route";
import { setCamera, useCamera } from "./camera";
import { endScreen, setScreen } from "./screen";

/**
 * This phone's side of the voice session (`@tokuly/core/voice`): how it connects and takes the
 * phone's sound (`lib/livekit.ts`), and how it asks. A room is entered by an account: its door
 * keeps it, and `lifecycle.ts` leaves before that account goes.
 */
export const useVoice = create<VoiceState>(() => ({ active: null, exit: null }));

export const voice: Voice<Room> = voiceSession<Room>(useVoice, {
  // Whatever else held the phone's sound (a broadcast) lets go first.
  open({ call }) {
    useCamera.setState({ front: true });
    return openRoom(
      { name: "voice", letGo: () => voice.leave({ wayBack: false }) },
      call ? startRoute(call.video) : "speaker",
    );
  },
  async close(room) {
    endScreen(room);
    await closeRoom(room);
  },
  askMicrophone: () =>
    askPermission("microphone", {
      title: i18n.t("mobile:voice.microphoneAsk.title"),
      reason: i18n.t("mobile:voice.microphoneAsk.body"),
    }),
  noMicrophone: () => say(VOICE_ANSWERS, "mobile:voice.noMicrophone"),
  camera: setCamera,
  screen: setScreen,
  backOnline(attempt) {
    return new Promise((resolve) => {
      let offFrame = () => {};
      const done = () => {
        clearTimeout(timer);
        offFrame();
        resolve();
      };
      const timer = setTimeout(done, Math.min(1000 * 2 ** attempt, 15_000));
      offFrame = realtime().onFrame((frame) => {
        if (frame.body.case === "welcome") done();
      });
    });
  },
  askToLeave: ({ left, title, to }) =>
    confirm({
      title: i18n.t(`voice:leave.${left}.title`, { title }),
      description: i18n.t(`voice:leave.${left}.body`),
      confirmLabel: i18n.t(`voice:leave.confirm.${to}`),
    }),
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
