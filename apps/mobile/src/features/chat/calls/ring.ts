import type { QueryClient } from "@tanstack/react-query";
import { callPushOf, ringIsFresh } from "@tokuly/core/chat";
import { AppState } from "react-native";
import { create } from "zustand";
import { api } from "#/lib/api";
import {
  bringAppForward,
  callScreenReady,
  endIncomingCall,
  showIncomingCall,
} from "#/platform/call-screen";
import { cancelReminder, showNotice } from "#/platform/notifications";
import { callClient } from "../data";
import { joinCall } from "./session";

/**
 * Calls that ring while the app is closed or off screen. The server pushes
 * a ringing call to the app's code (notify's "Calls"), and the app puts it
 * on the system's call screen; the push that the call was missed, or
 * answered on another device, takes it off again. Where the system's call
 * screen is not switched on, the ring is an ordinary notification. On
 * screen the app rings itself, as the realtime connection hears of the call.
 */
export async function onCallPush(
  data: unknown,
  now = Date.now(),
  onScreen = AppState.currentState === "active",
): Promise<void> {
  const push = callPushOf(data);
  if (!push) return;
  const notice = { title: push.title, body: push.body, path: push.path, channel: push.channelId };
  const noticeId = push.tag || push.callId;
  switch (push.signal) {
    case "ring":
      if (onScreen || !ringIsFresh(push, now)) return;
      if (await callScreenReady())
        showIncomingCall({ callId: push.callId, caller: push.title, video: push.video });
      else await showNotice(noticeId, notice);
      return;
    case "missed":
      endIncomingCall(push.callId);
      if (!onScreen) await showNotice(noticeId, notice);
      return;
    case "stop":
      endIncomingCall(push.callId);
      await cancelReminder(noticeId);
      return;
  }
}

/** A call answered on the system's screen, for the signed-in app to join. */
export const useAnsweredCall = create<{ callId: string | null }>(() => ({ callId: null }));

/** The person answered on the system's screen: the app comes up and joins the call. */
export function answerOnCallScreen(callId: string): void {
  useAnsweredCall.setState({ callId });
  bringAppForward();
}

/** Joins a call answered on the system's screen, which then lets go of it: the app's call screen takes over. */
export async function joinAnsweredCall(queryClient: QueryClient, callId: string): Promise<void> {
  try {
    const { call } = await callClient().getCall({ callId });
    if (call) await joinCall(queryClient, call);
  } finally {
    endIncomingCall(callId);
  }
}

/**
 * The person declined on the system's screen. The app may have been started
 * just for the push, signed out of memory: one refresh signs it back in
 * (a restore would wait out a rate limit, longer than Android lets this run).
 */
export async function declineOnCallScreen(callId: string): Promise<void> {
  const session = api().session;
  if (session.state.status !== "signedIn") await session.refresh().catch(() => {});
  if (session.state.status !== "signedIn") return;
  // Ended or answered elsewhere in the meantime: nothing left to decline.
  await callClient()
    .declineCall({ callId })
    .catch(() => {});
}
