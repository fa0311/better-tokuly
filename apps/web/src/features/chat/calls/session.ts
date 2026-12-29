import type { QueryClient } from "@tanstack/react-query";
import { type chat, errorReason } from "@tokuly/api";
import { type CallWanted, callDoor } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import type { CallRoom, VoiceSession } from "@tokuly/core/voice";
import { toast } from "sonner";
import { askPermission } from "#/components/permission";
import { useVoice, voice } from "#/features/voice";
import { say } from "#/lib/say";
import { callClient } from "../api";
import { errorMessage } from "../errors";
import { useLive } from "../live";

/** The call this browser is in: the voice session (`#/features/voice`), when what it is in is a call. */
export type ActiveCall = VoiceSession & { call: CallRoom };

export function useActiveCall(): ActiveCall | null {
  return useVoice(({ active }) => (active?.call ? (active as ActiveCall) : null));
}

/** Its ID: empty until the server has made it, `undefined` in none. */
export function useActiveCallId(): string | undefined {
  return useVoice(({ active }) => (active?.kind === "call" ? active.id : undefined));
}

async function enter(
  queryClient: QueryClient,
  wanted: CallWanted,
  onTaken?: () => void,
): Promise<void> {
  if (!(await voice.mayLeaveFor({ kind: "call", id: wanted.id }))) return;
  await voice.enter(
    callDoor(wanted, {
      queryClient,
      service: callClient(),
      onCall: (call) => useLive.getState().setCall(call),
      // Refused, the call goes on: the person hears the others and can turn the microphone on later.
      microphone: () => askPermission("microphone"),
      camera: wanted.video,
      onTaken,
      onOver: () => say(CHAT_ANSWERS, "call.toast.ended"),
      onFailed: (error) => toast.error(errorMessage(error)),
    }),
  );
}

/**
 * Accepts a ringing call, or joins the call running in a group. `onTaken` runs once the person has
 * left where they were for it: until then an incoming call rings on.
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
  try {
    const { call } = await callClient().declineCall({ callId });
    if (call) useLive.getState().setCall(call);
  } catch (error) {
    // Ended or answered elsewhere in the meantime: nothing left to decline.
    if (errorReason(error) !== "CALL_ENDED" && errorReason(error) !== "ALREADY_JOINED")
      toast.error(errorMessage(error));
  }
}

/** The call ended for everyone (an event said so): close the screen without leaving again. */
export function callEnded(callId: string): void {
  voice.putOutside("call", callId, "ended");
}
