import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create, fromDate } from "@tokuly/api";
import { chatKeys } from "@tokuly/core/chat";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { answerConfirm, pendingConfirms } from "#/components/confirm";
import { currentAccount } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { flipCamera as flip, useCamera } from "#/features/voice/camera";
import lifecycle from "#/features/voice/lifecycle";
import { useVoice, voice } from "#/features/voice/session";
import { api } from "#/lib/api";
import { type PermissionKind, requestPermission } from "#/platform/permissions";
import { said } from "#/testing/overlays";
import { buttonsIn } from "#/testing/places";
import { testQueryClient } from "#/testing/query";
import { CallHistoryScreen } from "../calls/call-history-screen";
import { CallHost } from "../calls/call-host";
import { callEnded, startCall } from "../calls/session";
import { useLive } from "../live";
import { MessageBubble } from "../message-bubble";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));
jest.mock("livekit-client", () => ({
  RoomEvent: new Proxy({}, { get: (_target, name) => String(name) }),
  Track: { Source: { Camera: "camera" } },
  VideoPresets: {
    h180: { resolution: { width: 320, height: 180 } },
    h360: { resolution: { width: 640, height: 360 } },
    h720: {
      resolution: { width: 1280, height: 720, frameRate: 30 },
      encoding: { maxBitrate: 1_700_000, maxFramerate: 30 },
    },
  },
}));
const mockOutputs = jest.fn(async () => ({ routes: ["speaker", "earpiece"], inUse: "earpiece" }));
const mockChoose = jest.fn(async (_route: string) => {});
jest.mock("#/platform/audio-route", () => ({
  audioOutputs: () => mockOutputs(),
  chooseAudioRoute: (route: string) => mockChoose(route),
  watchAudioOutputs: () => () => {},
}));
const mockOpened = jest.fn();
const mockAllowed: Partial<Record<PermissionKind, "ask" | "denied">> = {};
jest.mock("#/platform/permissions", () => ({
  permissionState: async (kind: PermissionKind) => mockAllowed[kind] ?? "granted",
  requestPermission: jest.fn(async () => "granted"),
  openPermissionSettings: jest.fn(),
}));
// LiveKit is the device's: a connection that opens at once and holds no one else.
const mockRooms: {
  connect: jest.Mock;
  disconnect: jest.Mock;
  mic: jest.Mock;
  camera: jest.Mock;
  restartCamera: jest.Mock;
  share: jest.Mock;
  stopShare: jest.Mock;
  remoteParticipants: Map<string, unknown>;
}[] = [];
jest.mock("#/lib/livekit", () => ({
  openRoom: async (_owner: unknown, output: string) => {
    mockOpened(output);
    const mic = jest.fn(async (on: boolean) => {
      localParticipant.isMicrophoneEnabled = on;
    });
    const restartCamera = jest.fn(async () => {});
    let cameraTrack: { restartTrack: jest.Mock } | undefined;
    const camera = jest.fn(async (enabled: boolean) => {
      localParticipant.isCameraEnabled = enabled;
      if (enabled) cameraTrack ??= { restartTrack: restartCamera };
    });
    const stopShare = jest.fn();
    const person = (identity: string) => ({
      identity,
      isMicrophoneEnabled: true,
      isSpeaking: false,
      isCameraEnabled: false,
      isScreenShareEnabled: false,
    });
    const localParticipant = {
      ...person("me"),
      audioTrackPublications: new Map(),
      setMicrophoneEnabled: mic,
      setCameraEnabled: camera,
      setScreenShareEnabled: jest.fn(async (on: boolean) => {
        localParticipant.isScreenShareEnabled = on;
      }),
      createScreenTracks: jest.fn(async () => [{ stop: stopShare }]),
      publishTrack: jest.fn(async () => {
        localParticipant.isScreenShareEnabled = true;
      }),
      getTrackPublication: (source: string) =>
        source === "camera" && cameraTrack ? { track: cameraTrack } : undefined,
    };
    const room = {
      on: () => {},
      connect: jest.fn(async () => {}),
      disconnect: jest.fn(async () => {}),
      mic,
      camera,
      restartCamera,
      remoteParticipants: new Map(),
      localParticipant,
      share: localParticipant.createScreenTracks,
      stopShare,
    };
    mockRooms.push(room);
    return room;
  },
  closeRoom: async (room: { disconnect(): Promise<void> }) => room.disconnect(),
}));

const flipCamera = () => flip(voice.connection());
const toggleCamera = () => voice.toggleCamera();

/** The connection the call opened. */
function firstRoom() {
  const room = mockRooms[0];
  if (!room) throw new Error("no connection was opened");
  return room;
}

const user = (id: string) => ({ id, handle: id, displayName: id.toUpperCase() });
const CREDENTIALS = { url: "ws://livekit", token: "token", room: "call-1" };

const ringing = (id: string) =>
  create(chat.CallSchema, {
    id,
    conversationId: "c1",
    state: chat.CallState.RINGING,
    startedBy: user("friend"),
    participants: [
      { user: user("friend"), state: chat.CallParticipantState.JOINED },
      { user: user("me"), state: chat.CallParticipantState.RINGING },
    ],
  });

/** The API of one account, and every call it was asked to make. */
function account() {
  const calls: string[] = [];
  const service = {
    startCall: async (request: { conversationId: string; video: boolean }) => {
      calls.push(`startCall:${request.conversationId}:${request.video}`);
      return { call: { ...ringing("call-1"), startedBy: user("me") }, credentials: CREDENTIALS };
    },
    joinCall: async (request: { callId: string }) => {
      calls.push(`joinCall:${request.callId}`);
      return {
        call: { ...ringing(request.callId), state: chat.CallState.ACTIVE },
        credentials: CREDENTIALS,
      };
    },
    leaveCall: async (request: { callId: string }) =>
      void calls.push(`leaveCall:${request.callId}`),
    declineCall: async (request: { callId: string }) =>
      void calls.push(`declineCall:${request.callId}`),
    getConversation: async () => ({ conversation: { id: "c1", members: [user("friend")] } }),
    getCapabilities: async () => ({ capabilities: { callsEnabled: true } }),
    listCalls: async (request: { missedOnly: boolean }) => {
      calls.push(`listCalls:${request.missedOnly}`);
      const missed = create(chat.CallSchema, {
        id: "old-1",
        conversationId: "c1",
        startedBy: user("friend"),
        state: chat.CallState.ENDED,
        canCallAgain: true,
        participants: [
          { user: user("friend"), state: chat.CallParticipantState.LEFT },
          { user: user("me"), state: chat.CallParticipantState.MISSED },
        ],
      });
      const mine = create(chat.CallSchema, {
        id: "old-2",
        conversationId: "c1",
        video: true,
        state: chat.CallState.ENDED,
        canCallAgain: true,
        startedBy: user("me"),
        durationSeconds: 75,
        participants: [
          { user: user("me"), state: chat.CallParticipantState.LEFT },
          { user: user("friend"), state: chat.CallParticipantState.LEFT },
        ],
      });
      return { calls: request.missedOnly ? [missed] : [missed, mine], page: {} };
    },
  };
  return { object: { service: () => service }, calls };
}

function signIn(who: ReturnType<typeof account>) {
  jest.mocked(api).mockReturnValue(who.object as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "session-me", me: { user: user("me") } },
  } as never);
}

async function host() {
  const queryClient = testQueryClient();
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <CallHost />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  return queryClient;
}

describe("calls", () => {
  beforeEach(() => {
    mockRooms.length = 0;
    delete mockAllowed.microphone;
    delete mockAllowed.camera;
    useVoice.setState({ active: null });
    useLive.getState().reset();
  });

  it("starts a voice call, shows its screen, and hangs up", async () => {
    const me = account();
    signIn(me);
    const queryClient = await host();
    await act(() => startCall(queryClient, "c1", false));
    expect(me.calls).toEqual(["startCall:c1:false"]);
    expect(useVoice.getState().active).toMatchObject({
      id: "call-1",
      phase: "connected",
    });
    expect(firstRoom().connect).toHaveBeenCalledWith("ws://livekit", "token");
    expect(firstRoom().mic).toHaveBeenCalledWith(true);
    expect(screen.getByTestId("call-screen")).toBeOnTheScreen();

    await act(() => fireEvent.press(screen.getByTestId("voice-leave")));
    expect(me.calls).toContain("leaveCall:call-1");
    expect(firstRoom().disconnect).toHaveBeenCalled();
    expect(screen.queryByTestId("call-screen")).toBeNull();
  });

  it("is muted, reopened and left from the small player, as every voice room", async () => {
    const me = account();
    signIn(me);
    const queryClient = await host();
    await act(() => startCall(queryClient, "c1", false));
    await act(() => fireEvent.press(screen.getByTestId("call-minimize")));
    expect(screen.queryByTestId("call-screen")).toBeNull();
    expect(screen.getByTestId("voice-small-mic")).toBeSelected();

    await act(() => fireEvent.press(screen.getByTestId("voice-small-mic")));
    expect(firstRoom().mic).toHaveBeenLastCalledWith(false);
    expect(screen.getByTestId("voice-small-mic")).not.toBeSelected();

    await act(() => fireEvent.press(screen.getByTestId("voice-small-open")));
    expect(screen.queryByTestId("voice-small")).toBeNull();
    expect(screen.getByTestId("voice-mic")).not.toBeSelected();

    await act(() => fireEvent.press(screen.getByTestId("call-minimize")));
    await act(() => fireEvent.press(screen.getByTestId("voice-small-leave")));
    expect(me.calls).toContain("leaveCall:call-1");
    expect(screen.queryByTestId("voice-small")).toBeNull();
  });

  it("starts a video call on the front camera, in 720p and simulcast layers", async () => {
    const me = account();
    signIn(me);
    const queryClient = await host();
    await act(() => startCall(queryClient, "c1", true));
    expect(firstRoom().camera).toHaveBeenCalledWith(
      true,
      expect.objectContaining({
        facingMode: "user",
        resolution: expect.objectContaining({ width: 1280, height: 720 }),
      }),
      expect.objectContaining({ simulcast: true, videoSimulcastLayers: expect.any(Array) }),
    );
    expect(useVoice.getState().active).toMatchObject({ cameraOn: true });
    expect(useCamera.getState().front).toBe(true);
    expect(screen.getByTestId("voice-flip")).toBeOnTheScreen();

    // The first flip goes to the back camera, the next one back to the front.
    await act(() => flipCamera());
    expect(firstRoom().restartCamera).toHaveBeenLastCalledWith(
      expect.objectContaining({ facingMode: "environment" }),
    );
    expect(useCamera.getState().front).toBe(false);
    await act(() => flipCamera());
    expect(firstRoom().restartCamera).toHaveBeenLastCalledWith(
      expect.objectContaining({ facingMode: "user" }),
    );
    expect(useCamera.getState().front).toBe(true);
    await act(() => callEnded("call-1"));
  });

  it("turns the camera back on facing the person, even after a flip", async () => {
    const me = account();
    signIn(me);
    const queryClient = await host();
    await act(() => startCall(queryClient, "c1", true));
    await act(() => flipCamera());
    await act(() => toggleCamera());
    expect(firstRoom().camera).toHaveBeenLastCalledWith(false);
    expect(useVoice.getState().active).toMatchObject({ cameraOn: false });

    firstRoom().restartCamera.mockClear();
    await act(() => toggleCamera());
    expect(firstRoom().camera).toHaveBeenLastCalledWith(
      true,
      expect.objectContaining({ facingMode: "user" }),
      expect.objectContaining({ simulcast: true }),
    );
    // The track kept the back camera through the pause: it is restarted on the front one.
    expect(firstRoom().restartCamera).toHaveBeenCalledWith(
      expect.objectContaining({ facingMode: "user" }),
    );
    expect(useVoice.getState().active).toMatchObject({ cameraOn: true });
    expect(useCamera.getState().front).toBe(true);
    await act(() => callEnded("call-1"));
  });

  it("starts a voice call without the camera", async () => {
    const me = account();
    signIn(me);
    const queryClient = await host();
    await act(() => startCall(queryClient, "c1", false));
    expect(firstRoom().camera).not.toHaveBeenCalled();
    // Nothing to switch while the camera is off, but its place is kept.
    expect(screen.getByTestId("voice-flip")).toBeDisabled();
    await act(() => callEnded("call-1"));
  });

  it("keeps every control in its place when the camera comes and goes", async () => {
    signIn(account());
    const queryClient = await host();
    await act(() => startCall(queryClient, "c1", false));
    const controls = buttonsIn("call-screen");
    expect(controls).toEqual([
      "call-minimize",
      "call-on-map",
      "voice-mic",
      "voice-audio",
      "voice-camera",
      "voice-flip",
      "voice-leave",
    ]);
    await act(() => toggleCamera());
    expect(screen.getByTestId("voice-flip")).toBeEnabled();
    expect(buttonsIn("call-screen")).toEqual(controls);
    await act(() => toggleCamera());
    expect(buttonsIn("call-screen")).toEqual(controls);
    await act(() => callEnded("call-1"));
  });

  it("shares the screen and stops, and takes a no to the system's question in silence", async () => {
    const os = jest.replaceProperty(Platform, "OS", "android");
    signIn(account());
    const queryClient = await host();
    await act(() => startCall(queryClient, "c1", false));
    await act(() => fireEvent.press(screen.getByTestId("voice-share-screen")));
    expect(firstRoom().share).toHaveBeenCalledTimes(1);
    await act(() => fireEvent.press(screen.getByLabelText("画面共有を止める")));
    expect(screen.getByLabelText("画面を共有")).toBeOnTheScreen();

    firstRoom().share.mockRejectedValueOnce(new Error("NotAllowedError"));
    await act(() => fireEvent.press(screen.getByTestId("voice-share-screen")));
    expect(said).not.toHaveBeenCalled();
    firstRoom().share.mockRejectedValueOnce(new Error("AbortError"));
    await act(() => fireEvent.press(screen.getByTestId("voice-share-screen")));
    expect(said).toHaveBeenCalledTimes(1);
    os.restore();
    await act(() => callEnded("call-1"));
  });

  it("records nothing where the call ended behind the system's question", async () => {
    const os = jest.replaceProperty(Platform, "OS", "android");
    signIn(account());
    const queryClient = await host();
    await act(() => startCall(queryClient, "c1", false));
    const { share, stopShare } = firstRoom();
    let yes = (_tracks: { stop: jest.Mock }[]) => {};
    share.mockReturnValueOnce(new Promise((resolve) => (yes = resolve)));
    await act(() => fireEvent.press(screen.getByTestId("voice-share-screen")));
    await act(() => callEnded("call-1"));
    expect(stopShare).not.toHaveBeenCalled();
    await act(async () => yes([{ stop: stopShare }]));
    expect(stopShare).toHaveBeenCalledTimes(1);
    os.restore();
  });

  it("shows everybody alike in a grid, or one of them large", async () => {
    signIn(account());
    const queryClient = await host();
    await act(() => startCall(queryClient, "c1", false));
    // Two people have nothing to choose between.
    expect(screen.queryByTestId("call-view")).toBeNull();
    for (const identity of ["friend", "third"])
      firstRoom().remoteParticipants.set(identity, {
        identity,
        name: identity,
        isMicrophoneEnabled: true,
        isSpeaking: false,
        getTrackPublication: () => undefined,
      });
    await act(() => toggleCamera());
    expect(screen.getByTestId("call-speaker")).toBeOnTheScreen();
    await act(() => fireEvent.press(screen.getByTestId("call-view")));
    expect(screen.getByTestId("call-grid")).toBeOnTheScreen();
    expect(screen.getByText("third")).toBeOnTheScreen();
    await act(() => callEnded("call-1"));
  });

  it("starts on the earpiece, a video call on the loudspeaker, and switches between them", async () => {
    signIn(account());
    const queryClient = await host();
    await act(() => startCall(queryClient, "c1", true));
    expect(mockOpened).toHaveBeenLastCalledWith("speaker");
    await act(() => callEnded("call-1"));

    await act(() => startCall(queryClient, "c1", false));
    expect(mockOpened).toHaveBeenLastCalledWith("earpiece");
    expect(screen.getByLabelText("音の出るところ：耳にあてて聞く")).toBeEnabled();
    await act(() => fireEvent.press(screen.getByTestId("voice-audio")));
    expect(mockChoose).toHaveBeenLastCalledWith("speaker");
    expect(screen.getByLabelText("音の出るところ：スピーカー")).toBeOnTheScreen();
    await act(() => callEnded("call-1"));
  });

  it("lists the outputs when headphones are there, in the same row of controls", async () => {
    signIn(account());
    mockOutputs.mockResolvedValueOnce({
      routes: ["speaker", "earpiece", "bluetooth"],
      inUse: "bluetooth",
    });
    const queryClient = await host();
    await act(() => startCall(queryClient, "c1", false));
    const controls = buttonsIn("call-screen");
    await act(() => fireEvent.press(screen.getByTestId("voice-audio")));
    expect(screen.getByTestId("sheet-audio-bluetooth")).toBeSelected();
    await act(() => fireEvent.press(screen.getByTestId("sheet-audio-earpiece")));
    expect(mockChoose).toHaveBeenLastCalledWith("earpiece");
    expect(buttonsIn("call-screen")).toEqual(controls);
    await act(() => callEnded("call-1"));
  });

  it("says that it rings until someone answers, connects until they are there, then how long they have talked", async () => {
    signIn(account());
    const queryClient = await host();
    await act(() => startCall(queryClient, "c1", false));
    expect(screen.getByTestId("call-status")).toHaveTextContent("呼び出し中…");
    await act(() =>
      useLive.getState().setCall(
        create(chat.CallSchema, {
          ...ringing("call-1"),
          state: chat.CallState.ACTIVE,
          answeredAt: fromDate(new Date(Date.now() - 65_000)),
        }),
      ),
    );
    // Answered is not yet heard.
    expect(screen.getByTestId("call-status")).toHaveTextContent("接続中…");
    await act(() => {
      const { active } = useVoice.getState();
      if (active) useVoice.setState({ active: { ...active, met: true } });
    });
    expect(screen.getByTestId("call-status")).toHaveTextContent(/^1:0\d$/);
    await act(() => callEnded("call-1"));
  });

  it("rings for an incoming call, answers it, and closes when it ends", async () => {
    const me = account();
    signIn(me);
    await host();
    await act(() => useLive.getState().setCall(ringing("call-2")));
    expect(screen.getByTestId("incoming-call")).toBeOnTheScreen();

    await act(() => fireEvent.press(screen.getByTestId("call-accept")));
    expect(me.calls).toEqual(["joinCall:call-2"]);
    expect(screen.queryByTestId("incoming-call")).toBeNull();
    expect(screen.getByTestId("call-screen")).toBeOnTheScreen();

    // The call ended for everyone: the screen goes without leaving again.
    await act(() => callEnded("call-2"));
    expect(screen.queryByTestId("call-screen")).toBeNull();
    expect(me.calls).not.toContain("leaveCall:call-2");
  });

  it("asks for the microphone while the call still rings, and answers only with it", async () => {
    mockAllowed.microphone = "ask";
    const me = account();
    signIn(me);
    await host();
    await act(() => useLive.getState().setCall(ringing("call-2")));

    // A no: nobody was told anything, and the call rings on, to answer or decline.
    await act(() => fireEvent.press(screen.getByTestId("call-accept")));
    expect(pendingConfirms()).toHaveLength(1);
    await act(() => answerConfirm(false));
    expect(me.calls).toEqual([]);
    expect(screen.getByTestId("incoming-call")).toBeOnTheScreen();
    expect(screen.queryByTestId("call-screen")).toBeNull();

    await act(() => fireEvent.press(screen.getByTestId("call-accept")));
    expect(me.calls).toEqual([]);
    await act(() => answerConfirm(true));
    expect(requestPermission).toHaveBeenCalledWith("microphone");
    expect(me.calls).toEqual(["joinCall:call-2"]);
    await waitFor(() => expect(screen.queryByTestId("incoming-call")).toBeNull());
    await act(() => callEnded("call-2"));
  });

  it("goes on as a voice call where the camera is refused", async () => {
    mockAllowed.camera = "denied";
    const me = account();
    signIn(me);
    const queryClient = await host();
    const starting = startCall(queryClient, "c1", true);
    await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 0))));
    await act(() => answerConfirm(false));
    await act(() => starting);
    expect(me.calls).toEqual(["startCall:c1:true"]);
    expect(firstRoom().camera).not.toHaveBeenCalled();
    await act(() => callEnded("call-1"));
  });

  it("declines a ringing call", async () => {
    const me = account();
    signIn(me);
    await host();
    await act(() => useLive.getState().setCall(ringing("call-3")));
    await act(() => fireEvent.press(screen.getByTestId("call-decline")));
    expect(me.calls).toEqual(["declineCall:call-3"]);
    expect(screen.queryByTestId("incoming-call")).toBeNull();
  });

  it("ends the call of an account that leaves, with that account's API", async () => {
    const me = account();
    signIn(me);
    const queryClient = await host();
    await act(() => startCall(queryClient, "c1", true));
    const leaving = currentAccount();
    // Another account takes over before the hook runs: the call still leaves as `me`.
    signIn(account());
    if (!leaving) throw new Error("not signed in");
    await act(async () => lifecycle.beforeLeave());
    expect(me.calls).toContain("leaveCall:call-1");
    expect(useVoice.getState().active).toBeNull();
  });

  it("lists the calls, missed ones apart, and calls back", async () => {
    const me = account();
    signIn(me);
    const queryClient = testQueryClient();
    await render(
      <QueryClientProvider client={queryClient}>
        <CallHistoryScreen />
      </QueryClientProvider>,
    );
    // 「不在着信」も分類タブの文字なので、行そのものが出るまで待つ。
    expect((await screen.findAllByTestId("call-row")).length).toBe(2);
    expect(screen.getByText(/1:15/)).toBeOnTheScreen();

    // The second row is my video call: calling back calls again, with video.
    const [, back] = await screen.findAllByTestId("call-back");
    if (!back) throw new Error("no call-back button on the second row");
    await act(() => fireEvent.press(back));
    expect(me.calls).toContain("startCall:c1:true");
    await act(() => useVoice.getState().active && callEnded("call-1"));
  });
  it("shows a call in the timeline and calls back from it", async () => {
    const me = account();
    signIn(me);
    const queryClient = testQueryClient();
    const message = create(chat.MessageSchema, {
      id: "message-call",
      conversationId: "c1",
      kind: chat.MessageKind.CALL,
      createdAt: fromDate(new Date(2026, 10, 3, 12, 0)),
      call: {
        callId: "call-9",
        video: false,
        state: chat.CallState.ENDED,
        endReason: chat.CallEndReason.MISSED,
        startedById: "friend",
      },
    });
    await render(
      <QueryClientProvider client={queryClient}>
        <MessageBubble
          message={message}
          myId="me"
          first
          last
          group={false}
          readers={0}
          canCall
          canCallAgain
          menu={() => ({ id: "m", actions: [] })}
          onJump={() => {}}
          onReact={() => {}}
          onUnsent={() => {}}
        />
      </QueryClientProvider>,
    );

    expect(screen.getByTestId("call-message")).toHaveTextContent(/不在着信/);
    const again = await screen.findByTestId("call-again");
    await act(() => fireEvent.press(again));
    await waitFor(() => expect(me.calls).toContain("startCall:c1:false"));
    await act(() => callEnded("call-1"));
  });
  it("offers no call where the other takes none, in the list and in the timeline", async () => {
    const queryClient = testQueryClient();
    const ended = {
      state: chat.CallState.ENDED,
      endReason: chat.CallEndReason.COMPLETED,
      video: false,
    };
    const message = create(chat.MessageSchema, {
      id: "message-call",
      conversationId: "c1",
      kind: chat.MessageKind.CALL,
      call: { callId: "call-9", startedById: "friend", ...ended },
    });
    const me = account();
    signIn(me);
    const { rerender } = await render(
      <QueryClientProvider client={queryClient}>
        <MessageBubble
          message={message}
          myId="me"
          first
          last
          group={false}
          readers={0}
          canCall
          menu={() => ({ id: "m", actions: [] })}
          onJump={() => {}}
          onReact={() => {}}
          onUnsent={() => {}}
        />
      </QueryClientProvider>,
    );
    expect(screen.getByTestId("call-message")).toBeOnTheScreen();
    expect(screen.queryByTestId("call-again")).toBeNull();
    // The list says it of each call; without it there is no button.
    queryClient.setQueryData(chatKeys.calls(false), {
      pages: [
        { calls: [create(chat.CallSchema, { id: "old-3", conversationId: "c1", ...ended })] },
      ],
      pageParams: [""],
    });
    queryClient.setQueryDefaults(chatKeys.calls(false), { staleTime: Number.POSITIVE_INFINITY });
    await rerender(
      <QueryClientProvider client={queryClient}>
        <CallHistoryScreen />
      </QueryClientProvider>,
    );
    expect(await screen.findByTestId("call-row")).toBeOnTheScreen();
    expect(screen.queryByTestId("call-back")).toBeNull();
  });
});
