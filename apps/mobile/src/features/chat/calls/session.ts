import type { QueryClient } from "@tanstack/react-query";
import { chat, errorReason } from "@tokuly/api";
import { type CallWanted, callDoor } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import type { CallRoom, VoiceSession } from "@tokuly/core/voice";
import { askPermission } from "#/components/permission";
import { toast } from "#/components/toast";
import { type Account, currentAccount, isActive } from "#/features/session/account";
import { askForCamera } from "#/features/voice/camera";
import { useVoice, voice } from "#/features/voice/session";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { useLive } from "../live";

/** The call this phone is in: the voice session (`#/features/voice`), when what it is in is a call. */
export type ActiveCall = VoiceSession & { call: CallRoom };

export function useActiveCall(): ActiveCall | null {
  return useVoice(({ active }) => (active?.call ? (active as ActiveCall) : null));
}

/** Its ID: empty until the server has made it, `undefined` in none. */
export function useActiveCallId(): string | undefined {
  return useVoice(({ active }) => (active?.kind === "call" ? active.id : undefined));
}

const callService = (account: Account) => account.api.service(chat.CallService);

/**
 * Asks for what the call needs before the server hears of it, so nobody waits in a call for an
 * answer to a question: an incoming call rings on meanwhile, one the person starts has not rung
 * yet. Without the microphone the call is not taken; without the camera it goes on as a voice call.
 */
async function askForDevices(
  video: boolean,
  incoming: boolean,
): Promise<{ camera: boolean } | null> {
  const microphone = await askPermission("microphone", {
    reason: i18n.t("mobile:chat.call.microphoneWhy"),
    fallback: i18n.t(
      incoming ? "mobile:chat.call.withoutIncoming" : "mobile:chat.call.withoutStarting",
    ),
  });
  if (!microphone) return null;
  return { camera: video && (await askForCamera()) };
}

async function enter(
  queryClient: QueryClient,
  wanted: CallWanted,
  onTaken?: () => void,
): Promise<void> {
  const account = currentAccount();
  if (!account || !(await voice.mayLeaveFor({ kind: "call", id: wanted.id }))) return;
  const devices = await askForDevices(wanted.video, Boolean(onTaken));
  if (!devices || !isActive(account)) return;
  await voice.enter(
    callDoor(wanted, {
      queryClient,
      service: callService(account),
      onCall: (call) => useLive.getState().setCall(call),
      microphone: async () => true,
      camera: devices.camera,
      onTaken,
      onOver: () => say(CHAT_ANSWERS, "call.toast.ended"),
      onFailed: (error) => isActive(account) && toast.error(errorMessage(error)),
    }),
  );
}

/**
 * Accepts a ringing call, or joins the call running in a group. `onTaken` runs once it is taken:
 * the microphone is allowed and the server is asked; until then an incoming call rings on.
 */
export async function joinCall(
  queryClient: QueryClient,
  { id, conversationId, video }: Pick<chat.Call, "id" | "conversationId" | "video">,
  onTaken?: () => void,
): Promise<void> {
  // In it already: its screen is what they look for.
  if (voice.current()?.id === id) return voice.setMinimized(false);
  await enter(queryClient, { id, conversationId, video }, onTaken);
}

/** Starts a voice or video call in a conversation and rings the others. */
export function startCall(
  queryClient: QueryClient,
  conversationId: string,
  video: boolean,
): Promise<void> {
  return enter(queryClient, { conversationId, video });
}

/** Says no to a ringing call. */
export async function declineCall(callId: string): Promise<void> {
  const account = currentAccount();
  if (!account) return;
  try {
    const { call } = await callService(account).declineCall({ callId });
    if (call) useLive.getState().setCall(call);
  } catch (error) {
    // Ended or answered elsewhere in the meantime: nothing left to decline.
    const reason = errorReason(error);
    if (reason === "CALL_ENDED" || reason === "ALREADY_JOINED") return;
    if (isActive(account)) toast.error(errorMessage(error));
  }
}

/** The call ended for everyone (an event said so): close the screen without leaving again. */
export function callEnded(callId: string): void {
  voice.putOutside("call", callId, "ended");
}
