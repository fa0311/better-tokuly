import type { QueryClient } from "@tanstack/react-query";
import { chat, errorReason } from "@tokuly/api";
import { patchConversation, readConversation } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import type { VoiceGuest } from "@tokuly/core/voice";
import {
  type LocalTrack,
  type LocalVideoTrack,
  type Room,
  RoomEvent,
  Track,
  type TrackPublishOptions,
  type VideoCaptureOptions,
  VideoPresets,
} from "livekit-client";
import { Platform } from "react-native";
import { create } from "zustand";
import { askPermission } from "#/components/permission";
import { toast } from "#/components/toast";
import { type Account, currentAccount, isActive } from "#/features/session/account";
import { voice } from "#/features/voice/session";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { closeRoom, openRoom } from "#/lib/livekit";
import { say } from "#/lib/say";
import { useLive } from "../live";
import { startRoute } from "./audio-route";

/**
 * The call this phone is in. There is at most one: its state lives here, its
 * LiveKit connection in this module, and the call screen (drawn over every
 * screen, `call-host.tsx`) shows both, so a call goes on while the person
 * looks elsewhere in the app. It belongs to the account that started or
 * answered it, and ends when that account leaves the device (`features/voice/lifecycle.ts`).
 */
export interface ActiveCall {
  /** Empty until the server has made the call. */
  callId: string;
  conversationId: string;
  /** Started as a video call. */
  video: boolean;
  startedByMe: boolean;
  phase: "starting" | "connecting" | "connected" | "reconnecting";
  /** Shrunk to a pill, so the app can be used while talking. */
  minimized: boolean;
  micOn: boolean;
  cameraOn: boolean;
  /** The camera in use faces the person. */
  frontCamera: boolean;
  /** The others see this phone's screen. */
  screenOn: boolean;
  /** Somebody else has been in the connection: until then nobody can be heard, answered or not. */
  met: boolean;
  /** Bumped whenever participants or tracks of the connection change. */
  revision: number;
}

export const useCallSession = create<{ active: ActiveCall | null }>(() => ({ active: null }));

let room: Room | null = null;
let owner: Account | null = null;

/** The LiveKit connection of the active call, once it exists. */
export function currentRoom(): Room | null {
  return room;
}

/**
 * What the camera captures: 720p at 30 fps, from the camera facing the person unless they flipped
 * it. The facing mode is always explicit: on Android the default device is usually the back one.
 */
export function cameraCapture(front: boolean): VideoCaptureOptions {
  return { facingMode: front ? "user" : "environment", resolution: VideoPresets.h720.resolution };
}

/** How the camera is sent: in three layers, so a weak connection on the other side gets a smaller one. */
export const CAMERA_PUBLISH: TrackPublishOptions = {
  simulcast: true,
  videoSimulcastLayers: [VideoPresets.h180, VideoPresets.h360],
  videoEncoding: VideoPresets.h720.encoding,
};

const cameraTrack = () =>
  room?.localParticipant.getTrackPublication(Track.Source.Camera)?.track as
    | LocalVideoTrack
    | undefined;

const t = (key: string) => i18n.t(key, { ns: "chat" });
const tm = (key: string) => i18n.t(key, { ns: "mobile" });
const callService = (account: Account) => account.api.service(chat.CallService);

function update(patch: Partial<ActiveCall>): void {
  const active = useCallSession.getState().active;
  if (active)
    useCallSession.setState({ active: { ...active, ...patch, revision: active.revision + 1 } });
}

/** The connection changed: what it holds is read again. */
function touch(): void {
  update((room?.remoteParticipants.size ?? 0) > 0 ? { met: true } : {});
}

function noteCall(queryClient: QueryClient, call: chat.Call): void {
  useLive.getState().setCall(call);
  patchConversation(queryClient, call.conversationId, (conversation) =>
    conversation.activeCallId === call.id
      ? conversation
      : { ...conversation, activeCallId: call.id },
  );
}

/** The call to the voice session: it has the microphone, and a room entered from it ends it. */
const inCall: VoiceGuest = {
  room: { kind: "call", id: "", title: "", emoji: "" },
  letGo: () => hangUp(),
};

/** Lets go of the connection and the devices, and closes the call screen. `true`: the way back into a room was offered. */
async function close(): Promise<boolean> {
  const leaving = room;
  room = null;
  owner = null;
  useCallSession.setState({ active: null });
  stopScreen();
  if (leaving) await closeRoom(leaving);
  return voice.giveBack(inCall);
}

/** The call is over, and not by this person's hand: they are told once, by the way back where there is one. */
async function closeEnded(): Promise<void> {
  if (!(await close())) say(CHAT_ANSWERS, "call.toast.ended");
}

async function connect(
  credentials: chat.CallCredentials | undefined,
  camera: boolean,
): Promise<void> {
  if (!credentials) throw new Error("no call credentials");
  const video = useCallSession.getState().active?.video ?? false;
  const session = await openRoom({ name: "call", letGo: () => hangUp() }, startRoute(video));
  // The person hung up while the connection was opening.
  if (!useCallSession.getState().active) return void closeRoom(session);
  room = session;
  const mine = () => room === session;
  for (const event of [
    RoomEvent.ParticipantConnected,
    RoomEvent.ParticipantDisconnected,
    RoomEvent.TrackSubscribed,
    RoomEvent.TrackUnsubscribed,
    RoomEvent.TrackMuted,
    RoomEvent.TrackUnmuted,
    RoomEvent.ActiveSpeakersChanged,
  ] as const) {
    session.on(event, () => mine() && touch());
  }
  // Sharing also ends outside the app, on the system's own notice of it.
  for (const event of [RoomEvent.LocalTrackPublished, RoomEvent.LocalTrackUnpublished] as const)
    session.on(
      event,
      () => mine() && update({ screenOn: session.localParticipant.isScreenShareEnabled }),
    );
  session.on(RoomEvent.Reconnecting, () => mine() && update({ phase: "reconnecting" }));
  session.on(RoomEvent.Reconnected, () => mine() && update({ phase: "connected" }));
  session.on(RoomEvent.Disconnected, () => {
    // The connection is gone for good (the call ended, or the network did).
    if (mine()) void close();
  });

  update({ phase: "connecting" });
  await session.connect(credentials.url, credentials.token);
  if (!mine()) return;
  update({ phase: "connected" });
  touch();

  try {
    await session.localParticipant.setMicrophoneEnabled(true);
    update({ micOn: true });
  } catch {
    say(CHAT_ANSWERS, "mobile:chat.call.noMicrophone");
  }
  if (camera && mine()) {
    try {
      await session.localParticipant.setCameraEnabled(true, cameraCapture(true), CAMERA_PUBLISH);
      update({ cameraOn: true, frontCamera: true });
    } catch {
      say(CHAT_ANSWERS, "mobile:chat.call.noCamera");
    }
  }
}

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
    reason: tm("chat.call.microphoneWhy"),
    fallback: tm(incoming ? "chat.call.withoutIncoming" : "chat.call.withoutStarting"),
  });
  if (!microphone) return null;
  return { camera: video && (await askForCamera()) };
}

const askForCamera = () =>
  askPermission("camera", {
    reason: t("call.cameraWhy"),
    fallback: tm("chat.call.withoutCamera"),
  });

/** One call at a time: says so when the phone is already in one. */
function busy(): boolean {
  if (!useCallSession.getState().active) return false;
  say(CHAT_ANSWERS, "call.toast.busy");
  return true;
}

async function begin(
  account: Account,
  conversationId: string,
  video: boolean,
  startedByMe: boolean,
  callId = "",
): Promise<boolean> {
  if (busy()) return false;
  owner = account;
  useCallSession.setState({
    active: {
      callId,
      conversationId,
      video,
      startedByMe,
      phase: "starting",
      minimized: false,
      micOn: false,
      cameraOn: false,
      frontCamera: true,
      screenOn: false,
      met: false,
      revision: 0,
    },
  });
  await voice.lend(inCall);
  if (useCallSession.getState().active) return true;
  // Hung up while the room before it was being left.
  voice.giveBack(inCall);
  return false;
}

/**
 * Accepts a ringing call, or joins the call running in a group. `onTaken` runs once it is taken:
 * the microphone is allowed and the server is asked; until then an incoming call rings on.
 */
export async function joinCall(
  queryClient: QueryClient,
  call: Pick<chat.Call, "id" | "conversationId" | "video">,
  onTaken?: () => void,
): Promise<void> {
  const account = currentAccount();
  if (!account || busy() || !(await voice.mayLeaveFor({ kind: "call" }))) return;
  const devices = await askForDevices(call.video, Boolean(onTaken));
  if (!devices || !isActive(account)) return;
  if (!(await begin(account, call.conversationId, call.video, false, call.id))) return;
  onTaken?.();
  try {
    const response = await callService(account).joinCall({ callId: call.id });
    if (response.call) noteCall(queryClient, response.call);
    await connect(response.credentials, devices.camera);
  } catch (error) {
    await close();
    // Joined on the server but never connected: do not stay in the call as a ghost.
    void callService(account)
      .leaveCall({ callId: call.id })
      .catch(() => {});
    if (isActive(account)) toast.error(errorMessage(error));
  }
}

/** Starts a voice or video call in a conversation and rings the others. */
export async function startCall(
  queryClient: QueryClient,
  conversationId: string,
  video: boolean,
): Promise<void> {
  const account = currentAccount();
  if (!account || busy() || !(await voice.mayLeaveFor({ kind: "call" }))) return;
  const devices = await askForDevices(video, false);
  if (!devices || !isActive(account)) return;
  if (!(await begin(account, conversationId, video, true))) return;
  try {
    const response = await callService(account).startCall({ conversationId, video });
    if (!useCallSession.getState().active) {
      // Hung up before the call existed: take it back.
      if (response.call)
        void callService(account)
          .leaveCall({ callId: response.call.id })
          .catch(() => {});
      return;
    }
    if (response.call) {
      update({ callId: response.call.id });
      noteCall(queryClient, response.call);
    }
    await connect(response.credentials, devices.camera);
  } catch (error) {
    const started = useCallSession.getState().active?.callId;
    await close();
    // The call exists but could not be connected to: end it rather than let it ring on.
    if (started)
      void callService(account)
        .leaveCall({ callId: started })
        .catch(() => {});
    // Somebody else started one in the meantime: join theirs instead.
    const running = readConversation(queryClient, conversationId)?.activeCallId;
    if (errorReason(error) === "CALL_IN_PROGRESS" && running && isActive(account))
      return joinCall(queryClient, { id: running, conversationId, video });
    if (isActive(account)) toast.error(errorMessage(error));
  }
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

/** Leaves the active call, as the account that is in it. */
export async function hangUp(): Promise<void> {
  const active = useCallSession.getState().active;
  const account = owner;
  if (!active) return;
  await close();
  if (active.callId && account)
    await callService(account)
      .leaveCall({ callId: active.callId })
      .catch(() => {});
}

/** The call ended for everyone (an event said so): close the screen without leaving again. */
export function callEnded(callId: string): void {
  if (useCallSession.getState().active?.callId !== callId) return;
  void closeEnded();
}

export function setMinimized(minimized: boolean): void {
  update({ minimized });
}

export async function toggleMicrophone(): Promise<void> {
  const active = useCallSession.getState().active;
  if (!room || !active) return;
  try {
    await room.localParticipant.setMicrophoneEnabled(!active.micOn);
    update({ micOn: !active.micOn });
  } catch {
    say(CHAT_ANSWERS, "mobile:chat.call.noMicrophone");
  }
}

/** Turns the camera off, or on again: on the front camera, whichever one was in use before. */
export async function toggleCamera(): Promise<void> {
  const active = useCallSession.getState().active;
  if (!room || !active) return;
  try {
    if (active.cameraOn) {
      await room.localParticipant.setCameraEnabled(false);
      update({ cameraOn: false });
      return;
    }
    const session = room;
    if (!(await askForCamera()) || room !== session) return;
    await room.localParticipant.setCameraEnabled(true, cameraCapture(true), CAMERA_PUBLISH);
    // Turned back on, the track keeps the device it had: after a flip, that is the back camera.
    if (!active.frontCamera) await cameraTrack()?.restartTrack(cameraCapture(true));
    update({ cameraOn: true, frontCamera: true });
  } catch {
    say(CHAT_ANSWERS, "mobile:chat.call.noCamera");
  }
}

/**
 * Android captures the screen while a service of the app runs (`app.config.ts`). iOS would need an
 * extension of its own beside the app, which there is none of yet.
 */
export const canShareScreen = (): boolean => Platform.OS === "android";

/** The person is being asked, or the answer is on its way: one question at a time. */
let askingForScreen = false;
/** What records the screen now, from the person's yes until sharing or the call ends. */
let screen: LocalTrack[] = [];

function stopScreen(): void {
  for (const track of screen) track.stop();
  screen = [];
}

/** Shows the phone's screen to the others, once the person said yes to the system; or stops. */
export async function toggleScreenShare(): Promise<void> {
  const session = room;
  if (!session || askingForScreen) return;
  const me = session.localParticipant;
  askingForScreen = true;
  try {
    if (me.isScreenShareEnabled) await me.setScreenShareEnabled(false);
    else {
      screen = await me.createScreenTracks();
      // The call may have ended behind the system's question: then nobody is there to see it.
      if (room === session) await Promise.all(screen.map((track) => me.publishTrack(track)));
      else stopScreen();
    }
  } catch (error) {
    stopScreen();
    // The person said no to the system's question, or the call is over: nothing to tell them.
    const no = `${(error as Error).name} ${(error as Error).message}`.includes("NotAllowedError");
    if (!no && room === session) say(CHAT_ANSWERS, "mobile:chat.call.noScreen");
  } finally {
    askingForScreen = false;
  }
  if (room === session) update({ screenOn: me.isScreenShareEnabled });
}

/** The front camera or the back one. */
export async function flipCamera(): Promise<void> {
  const active = useCallSession.getState().active;
  const track = cameraTrack();
  if (!active || !track) return;
  const frontCamera = !active.frontCamera;
  try {
    await track.restartTrack(cameraCapture(frontCamera));
    update({ frontCamera });
  } catch {
    say(CHAT_ANSWERS, "mobile:chat.call.noCamera");
  }
}
