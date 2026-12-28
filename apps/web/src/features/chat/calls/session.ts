import type { QueryClient } from "@tanstack/react-query";
import { type chat, errorReason } from "@tokuly/api";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import type { VoiceGuest } from "@tokuly/core/voice";
import type {
  LocalVideoTrack,
  Room,
  Track,
  TrackPublishOptions,
  VideoCaptureOptions,
  VideoPresets,
} from "livekit-client";
import { toast } from "sonner";
import { create } from "zustand";
import { askPermission } from "#/components/permission";
import { voice } from "#/features/voice";
import i18n from "#/lib/i18n";
import { loadLiveKit, sessionWriters, startRoomAudio } from "#/lib/livekit";
import { say } from "#/lib/say";
import { callClient } from "../api";
import { patchConversation, readConversation } from "../conversations";
import { errorMessage } from "../errors";
import { useLive } from "../live";

/**
 * The call this browser is in. There is at most one: its state lives here,
 * its LiveKit room in this module, and the call screen (mounted for the whole
 * app) draws both, so a call survives moving around the app.
 */
export interface ActiveCall {
  /** Empty until the server has created the call. */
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
  screenOn: boolean;
  /** The camera in use faces the person: only then is the self-view mirrored. */
  frontCamera: boolean;
  /** The cameras of this device, once the camera is on; switching is offered when there are two or more. */
  cameras: CameraChoice[];
  /** The device of the camera in use (`deviceId`), empty until known. */
  cameraId: string;
  /** The browser refuses to play sound until the person taps. */
  audioBlocked: boolean;
  /** Somebody else has been in the room: until then nobody can be heard, answered or not. */
  met: boolean;
  /** Bumped whenever participants or tracks of the room change. */
  revision: number;
}

export interface CameraChoice {
  deviceId: string;
  /** Empty when the browser does not say (before a permission, in some browsers). */
  label: string;
}

export const useCallSession = create<{ active: ActiveCall | null }>(() => ({ active: null }));

let room: Room | null = null;
/** LiveKit's video presets, once the client library is loaded. */
let presets: typeof VideoPresets | null = null;

/**
 * What the camera captures: 720p at 30 fps, from the camera facing the person unless they turned
 * it around. The facing mode is always explicit: the browser's default is often the back camera.
 */
export function cameraCapture(
  videoPresets: typeof VideoPresets,
  front: boolean,
): VideoCaptureOptions {
  return {
    facingMode: front ? "user" : "environment",
    resolution: videoPresets.h720.resolution,
  };
}

/** How the camera is sent: in three layers, so a weak connection on the other side gets a smaller one. */
export function cameraPublish(videoPresets: typeof VideoPresets): TrackPublishOptions {
  return {
    simulcast: true,
    videoSimulcastLayers: [videoPresets.h180, videoPresets.h360],
    videoEncoding: videoPresets.h720.encoding,
  };
}

/**
 * Whether a camera faces the person, from what the browser says of its track. A computer's
 * webcam usually says nothing, and faces the person; a phone says, and otherwise `assumed` (what
 * was asked for) stands.
 */
export function facesThePerson(facingMode: string | undefined, assumed = true): boolean {
  return facingMode ? facingMode === "user" : assumed;
}

/** Whether this device is a phone (or a tablet): its cameras are turned around, not picked from a list. */
export function turnsCameras(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
}

function cameraTrack(): LocalVideoTrack | undefined {
  return room?.localParticipant.getTrackPublication("camera" as Track.Source)?.track as
    | LocalVideoTrack
    | undefined;
}

/** Notes which camera is in use, and which cameras the device has, after the camera changed. */
async function noteCamera(assumedFront: boolean): Promise<void> {
  const settings = cameraTrack()?.mediaStreamTrack.getSettings();
  const devices = await navigator.mediaDevices?.enumerateDevices?.().catch(() => []);
  update({
    frontCamera: facesThePerson(settings?.facingMode, assumedFront),
    cameraId: settings?.deviceId ?? "",
    cameras: (devices ?? [])
      .filter((device) => device.kind === "videoinput" && device.deviceId)
      .map((device) => ({ deviceId: device.deviceId, label: device.label })),
  });
}

/** The LiveKit room of the active call, once it exists. */
export function currentRoom(): Room | null {
  return room;
}

const t = (key: string) => i18n.t(key, { ns: "chat" });

const { update, touch: bump } = sessionWriters(useCallSession);

/** The room changed: what it holds is read again. */
function touch(): void {
  if (room?.remoteParticipants.size) update({ met: true });
  bump();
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

/** Lets go of the room and the devices, and closes the call screen. `true`: the way back into a room was offered. */
async function close(): Promise<boolean> {
  const leaving = room;
  room = null;
  useCallSession.setState({ active: null });
  await leaving?.disconnect().catch(() => {});
  return voice.giveBack(inCall);
}

/** The call is over, and not by this person's hand: they are told once, by the way back where there is one. */
async function closeEnded(): Promise<void> {
  if (!(await close())) say(CHAT_ANSWERS, "call.toast.ended");
}

async function connect(
  credentials: chat.CallCredentials | undefined,
  microphone: boolean,
  video: boolean,
): Promise<void> {
  if (!credentials) throw new Error("no call credentials");
  const { Room, RoomEvent, VideoPresets } = await loadLiveKit();
  // The person hung up while the client was loading.
  if (!useCallSession.getState().active) return;
  presets = VideoPresets;
  const session = new Room({
    adaptiveStream: true,
    dynacast: true,
    videoCaptureDefaults: cameraCapture(VideoPresets, true),
    publishDefaults: cameraPublish(VideoPresets),
  });
  room = session;
  const mine = () => room === session;
  for (const event of [
    RoomEvent.ParticipantConnected,
    RoomEvent.ParticipantDisconnected,
    RoomEvent.TrackSubscribed,
    RoomEvent.TrackUnsubscribed,
    RoomEvent.TrackMuted,
    RoomEvent.TrackUnmuted,
    RoomEvent.LocalTrackPublished,
    RoomEvent.LocalTrackUnpublished,
    RoomEvent.ActiveSpeakersChanged,
  ] as const) {
    session.on(event, () => mine() && touch());
  }
  session.on(RoomEvent.Reconnecting, () => mine() && update({ phase: "reconnecting" }));
  session.on(RoomEvent.Reconnected, () => mine() && update({ phase: "connected" }));
  session.on(
    RoomEvent.AudioPlaybackStatusChanged,
    () => mine() && update({ audioBlocked: !session.canPlaybackAudio }),
  );
  // Screen sharing can be stopped from the browser's own bar.
  session.on(
    RoomEvent.LocalTrackUnpublished,
    () =>
      mine() &&
      update({
        screenOn: session.localParticipant.isScreenShareEnabled,
        cameraOn: session.localParticipant.isCameraEnabled,
      }),
  );
  session.on(RoomEvent.Disconnected, () => {
    if (!mine()) return;
    // The connection is gone for good (the call ended, or the network did).
    void closeEnded();
  });

  update({ phase: "connecting" });
  await session.connect(credentials.url, credentials.token);
  if (!mine()) return;
  update({ phase: "connected", audioBlocked: !session.canPlaybackAudio });
  touch();

  // Refused, the call goes on: the person hears the others and can turn the microphone on later.
  if (microphone) {
    try {
      await session.localParticipant.setMicrophoneEnabled(true);
      update({ micOn: true });
    } catch {
      say(CHAT_ANSWERS, "call.toast.noMicrophone");
    }
  }
  if (video && mine() && (await askPermission("camera", { reason: t("call.cameraWhy") }))) {
    try {
      await session.localParticipant.setCameraEnabled(true, cameraCapture(VideoPresets, true));
      update({ cameraOn: true });
      await noteCamera(true);
    } catch {
      say(CHAT_ANSWERS, "call.toast.noCamera");
    }
  }
}

async function begin(
  conversationId: string,
  video: boolean,
  startedByMe: boolean,
  callId = "",
): Promise<boolean> {
  const busy = () => {
    if (!useCallSession.getState().active) return false;
    say(CHAT_ANSWERS, "call.toast.busy");
    return true;
  };
  if (busy() || !(await voice.mayLeaveFor({ kind: "call" })) || busy()) return false;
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
      screenOn: false,
      frontCamera: true,
      cameras: [],
      cameraId: "",
      audioBlocked: false,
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
 * Accepts a ringing call, or joins the call running in a group. `onTaken` runs once the person has
 * left where they were for it: until then an incoming call rings on.
 */
export async function joinCall(
  queryClient: QueryClient,
  call: Pick<chat.Call, "id" | "conversationId" | "video">,
  onTaken?: () => void,
): Promise<void> {
  if (!(await begin(call.conversationId, call.video, false, call.id))) return;
  onTaken?.();
  // Asked before the call is taken: until the answer it rings on, and nobody waits in it.
  const microphone = await askPermission("microphone");
  if (useCallSession.getState().active?.callId !== call.id) return;
  try {
    const response = await callClient().joinCall({ callId: call.id });
    if (response.call) noteCall(queryClient, response.call);
    await connect(response.credentials, microphone, call.video);
  } catch (error) {
    toast.error(errorMessage(error));
    await close();
    // Joined on the server but never connected: do not stay in the call as a ghost.
    void callClient()
      .leaveCall({ callId: call.id })
      .catch(() => {});
  }
}

/** Starts a voice or video call in a conversation and rings the others. */
export async function startCall(
  queryClient: QueryClient,
  conversationId: string,
  video: boolean,
): Promise<void> {
  if (!(await begin(conversationId, video, true))) return;
  // Asked before it rings on the other side.
  const microphone = await askPermission("microphone");
  if (!useCallSession.getState().active) return;
  try {
    const response = await callClient().startCall({ conversationId, video });
    if (!useCallSession.getState().active) {
      // Hung up before the call existed: take it back.
      if (response.call)
        void callClient()
          .leaveCall({ callId: response.call.id })
          .catch(() => {});
      return;
    }
    if (response.call) {
      update({ callId: response.call.id });
      noteCall(queryClient, response.call);
    }
    await connect(response.credentials, microphone, video);
  } catch (error) {
    const started = useCallSession.getState().active?.callId;
    await close();
    // The call exists but could not be connected to: end it rather than let it ring on.
    if (started)
      void callClient()
        .leaveCall({ callId: started })
        .catch(() => {});
    // Somebody else started one in the meantime: join theirs instead.
    const running = readConversation(queryClient, conversationId)?.activeCallId;
    if (errorReason(error) === "CALL_IN_PROGRESS" && running)
      return joinCall(queryClient, { id: running, conversationId, video });
    toast.error(errorMessage(error));
  }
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

/** Leaves the active call. */
export async function hangUp(): Promise<void> {
  const active = useCallSession.getState().active;
  if (!active) return;
  await close();
  if (active.callId)
    await callClient()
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
  if (!active.micOn && !(await askPermission("microphone"))) return;
  try {
    await room.localParticipant.setMicrophoneEnabled(!active.micOn);
    update({ micOn: !active.micOn });
  } catch {
    say(CHAT_ANSWERS, "call.toast.noMicrophone");
  }
}

export async function toggleCamera(): Promise<void> {
  const active = useCallSession.getState().active;
  if (!room || !active) return;
  if (!active.cameraOn && !(await askPermission("camera", { reason: t("call.cameraWhy") }))) return;
  try {
    await room.localParticipant.setCameraEnabled(!active.cameraOn);
    update({ cameraOn: !active.cameraOn });
    if (!active.cameraOn) await noteCamera(active.frontCamera);
  } catch {
    say(CHAT_ANSWERS, "call.toast.noCamera");
  }
}

/** On a phone: the camera facing the person, or the one facing away. */
export async function flipCamera(): Promise<void> {
  const active = useCallSession.getState().active;
  const track = cameraTrack();
  if (!active || !track || !presets) return;
  const front = !active.frontCamera;
  try {
    await track.restartTrack(cameraCapture(presets, front));
    await noteCamera(front);
  } catch {
    say(CHAT_ANSWERS, "call.toast.noCamera");
  }
}

/** On a computer: one camera of the list. */
export async function chooseCamera(deviceId: string): Promise<void> {
  if (!room || !useCallSession.getState().active) return;
  try {
    await room.switchActiveDevice("videoinput", deviceId, true);
    await noteCamera(true);
  } catch {
    say(CHAT_ANSWERS, "call.toast.noCamera");
  }
}

/** Whether this browser can share the screen at all (phones cannot). */
export function canShareScreen(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.mediaDevices?.getDisplayMedia === "function"
  );
}

export async function toggleScreenShare(): Promise<void> {
  const active = useCallSession.getState().active;
  if (!room || !active) return;
  try {
    await room.localParticipant.setScreenShareEnabled(!active.screenOn);
    update({ screenOn: room.localParticipant.isScreenShareEnabled });
  } catch {
    // The person closed the browser's picker: not an error worth a toast.
    update({ screenOn: room.localParticipant.isScreenShareEnabled });
  }
}

/** After a tap: lets the browser play the others' sound. */
export async function unblockAudio(): Promise<void> {
  update({ audioBlocked: await startRoomAudio(() => room) });
}
