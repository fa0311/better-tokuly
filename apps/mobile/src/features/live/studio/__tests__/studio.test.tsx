import { clone } from "@bufbuild/protobuf";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { common, create, live } from "@tokuly/api";
import { liveKeys } from "@tokuly/core/live";
import { publishOverWhip } from "@tokuly/webrtc/session";
import { router, useFocusEffect, usePreventRemove } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { copyText } from "#/lib/clipboard";
import { useHiddenFromCapture } from "#/platform/capture";
import { answerConfirm } from "#/testing/overlays";
import { buttonsIn } from "#/testing/places";
import { testQueryClient } from "#/testing/query";
import lifecycle from "../../lifecycle";
import { closeBroadcast, useBroadcast } from "../broadcast";
import { ControlRoomScreen } from "../control-room-screen";
import { EditStreamScreen, NewStreamScreen } from "../stream-form";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
  useFocusEffect: jest.fn(),
  usePreventRemove: jest.fn(),
}));
jest.mock("#/lib/clipboard", () => ({ canCopy: () => true, copyText: jest.fn() }));
jest.mock("#/platform/capture", () => ({ useHiddenFromCapture: jest.fn() }));
jest.mock("expo-keep-awake", () => ({ useKeepAwake: jest.fn() }));
jest.mock("#/platform/permissions", () => ({
  ...jest.requireActual("#/platform/permissions"),
  permissionState: async () => "granted",
}));
jest.mock("#/platform/device", () => ({ deviceId: async () => "install-1" }));
jest.mock("@tokuly/webrtc/session", () => ({
  MediaSessionError: class extends Error {
    status = 0;
  },
  publishOverWhip: jest.fn(),
}));
// The phone's capture: a stream of one video and one audio track, whose stopping the tests see.
const mockTracks = {
  video: { stop: jest.fn(), enabled: true },
  audio: { stop: jest.fn(), enabled: true },
};
jest.mock("@livekit/react-native-webrtc", () => {
  const { View } = require("react-native");
  return {
    RTCView: () => require("react").createElement(View, { testID: "rtc-view" }),
    mediaDevices: {
      getUserMedia: jest.fn(async () => ({
        toURL: () => "stream-url",
        getTracks: () => [mockTracks.video, mockTracks.audio],
        getAudioTracks: () => [mockTracks.audio],
        getVideoTracks: () => [mockTracks.video],
      })),
    },
  };
});
// The player is the device's.
jest.mock("expo-video", () => ({
  VideoView: () => null,
  useVideoPlayer: () => ({
    addListener: () => ({ remove: () => {} }),
    replaceAsync: async () => {},
    play: () => {},
    currentOffsetFromLive: null,
  }),
}));
const mockScreen = { inFront: true, look: () => {} };
jest.mock("#/lib/screen-in-front", () => ({
  useScreenInFront: () => {
    const [inFront, setInFront] = require("react").useState(mockScreen.inFront);
    mockScreen.look = () => setInFront(mockScreen.inFront);
    return inFront;
  },
}));
/** Another screen opens over the one under test, or goes again. */
const inFront = (now: boolean) =>
  act(async () => {
    mockScreen.inFront = now;
    mockScreen.look();
  });
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: () => () => {},
    subscribe: () => ({ release: () => {} }),
    start: () => {},
  }),
}));

const STREAM = create(live.StreamSchema, {
  summary: {
    id: "s1",
    shortId: "abc",
    title: "まったり雑談",
    status: live.StreamStatus.UPCOMING,
    channel: { id: "c1", name: "ミナ" },
  },
  chat: { enabled: true },
  viewer: { isOwner: true, canChat: true },
  studio: { encoderConnected: false, autoStart: true },
  realtimeTopic: "live:s1",
});

/** The stream as it is on air. */
function onAirStream(studio: { encoderConnected?: boolean }) {
  return create(live.StreamSchema, {
    ...STREAM,
    summary: create(live.StreamSummarySchema, {
      id: "s1",
      shortId: "abc",
      title: "まったり雑談",
      channel: { id: "c1", name: "ミナ" },
      status: live.StreamStatus.LIVE,
    }),
    studio: create(live.StreamStudioInfoSchema, studio),
  });
}

const ingest = (key: string) =>
  create(live.IngestInfoSchema, {
    rtmpServerUrl: "rtmp://media.example/live",
    rtmpStreamKey: key,
    srtUrl: `srt://media.example:8890?streamid=${key}`,
    whipUrl: "https://media.example/whip",
    whipBearerToken: key,
  });

/** The API of one account: its stream, its channel, and what it was asked to write. */
function account(
  name: string,
  stream = STREAM,
  channels = [{ summary: { id: "c1", name: "ミナ", handle: "mina" } }],
) {
  const calls: string[] = [];
  const created: live.CreateStreamRequest[] = [];
  const updated: live.UpdateStreamRequest[] = [];
  const object = {
    service: () => ({
      getStream: async () => ({ stream }),
      listChatMessages: async () => ({ messages: [] }),
      listBlockedUsers: async () => ({ users: [] }),
      getGiftTiers: async () => ({ tiers: [] }),
      listMyChannels: async () => ({ channels: [...channels] }),
      createStream: async (request: live.CreateStreamRequest) => {
        created.push(request);
        calls.push(`${name}:create`);
        return { stream };
      },
      updateStream: async (request: live.UpdateStreamRequest) => {
        updated.push(request);
        return { stream };
      },
      getFollowSettings: async () => ({ settings: { locked: false } }),
      listCircles: async () => ({ circles: [{ id: "k1", name: "部活", emoji: "🎸" }] }),
      getIngestInfo: async () => {
        calls.push(`${name}:ingest`);
        return { ingest: ingest("secret") };
      },
      rotateStreamKey: async () => {
        calls.push(`${name}:rotate`);
        return { ingest: ingest("brand-new") };
      },
      getRealtimeStats: async () => ({
        stats: create(live.RealtimeStatsSchema, { status: stream.summary?.status }),
      }),
      endStream: async () => {
        calls.push(`${name}:end`);
        return {
          stream: { ...stream, summary: { ...stream.summary, status: live.StreamStatus.ENDED } },
        };
      },
    }),
  };
  return { object, calls, created, updated };
}

function signIn(who: ReturnType<typeof account>, sessionId: string) {
  jest.mocked(api).mockReturnValue(who.object as never);
  useSessionStore.setState({
    state: {
      status: "signedIn",
      sessionId,
      me: { user: { id: sessionId, handle: sessionId } },
    } as never,
  });
}

function show(
  element: React.ReactElement,
  retry = true,
  queryClient = retry
    ? testQueryClient()
    : testQueryClient({ defaultOptions: { queries: { retry } } }),
) {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>{element}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

/** Presses the destructive button of the confirmation the screen just asked. */
function confirmed() {
  answerConfirm(true);
}

beforeEach(async () => {
  await closeBroadcast();
  jest.clearAllMocks();
  mockScreen.inFront = true;
});

describe("the control room", () => {
  it("opens the camera, sends it to the stream with the key asked for just now, and stops", async () => {
    const closeSession = jest.fn();
    jest.mocked(publishOverWhip).mockResolvedValue({
      connection: { addEventListener: jest.fn() },
      close: closeSession,
    } as never);
    const a = account("a");
    signIn(a, "session-a");
    await show(<ControlRoomScreen streamId="abc" />);

    expect(await screen.findByTestId("rtc-view")).toBeOnTheScreen();
    expect(buttonsIn("broadcast-panel")).toEqual([
      "broadcast-start",
      "broadcast-mute",
      "broadcast-flip",
    ]);
    await fireEvent.press(screen.getByTestId("broadcast-start"));
    expect(a.calls).toContain("a:ingest");
    expect(publishOverWhip).toHaveBeenCalledWith(
      "https://media.example/whip",
      "secret",
      expect.anything(),
      expect.any(AbortSignal),
    );
    expect(await screen.findByTestId("broadcast-sending")).toBeOnTheScreen();
    // Muting and switching the camera are where they were.
    expect(buttonsIn("broadcast-panel")).toEqual([
      "broadcast-stop",
      "broadcast-mute",
      "broadcast-flip",
    ]);

    await fireEvent.press(screen.getByTestId("broadcast-stop"));
    expect(closeSession).toHaveBeenCalled();
    expect(screen.queryByTestId("broadcast-sending")).not.toBeOnTheScreen();
  });

  it("gives the encoder's key only when asked, replaces it after a question, and lets go of it", async () => {
    const a = account("a");
    signIn(a, "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    await screen.findByTestId("rtc-view");
    expect(a.calls).toEqual([]);
    expect(useHiddenFromCapture).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("control-method-encoder"));
    expect(useBroadcast.getState().phase).toBe("idle");
    expect(await screen.findByTestId("ingest-server")).toHaveTextContent(
      "rtmp://media.example/live",
    );
    expect(screen.queryByText(/secret/)).toBeNull();
    await fireEvent.press(screen.getByTestId("ingest-key-show"));
    expect(screen.getByTestId("ingest-key")).toHaveTextContent("secret");
    expect(useHiddenFromCapture).toHaveBeenCalled();
    // Copied as a secret: Android's own preview of the clipboard shows dots.
    await fireEvent.press(screen.getByTestId("ingest-key-copy"));
    expect(copyText).toHaveBeenLastCalledWith("secret", { secret: true });
    await fireEvent.press(screen.getByTestId("ingest-server-copy"));
    expect(jest.mocked(copyText).mock.lastCall?.[1]).toEqual({ secret: false });

    await fireEvent.press(screen.getByTestId("ingest-rotate"));
    expect(a.calls).toEqual(["a:ingest"]);
    await act(async () => confirmed());
    expect(a.calls).toEqual(["a:ingest", "a:rotate"]);
    expect(screen.getByTestId("ingest-key")).toHaveTextContent("brand-new");

    // Another screen over it: the panel goes, and is masked again when it is back.
    await inFront(false);
    expect(screen.queryByTestId("ingest-panel")).toBeNull();
    await inFront(true);
    expect(await screen.findByTestId("ingest-panel")).toBeOnTheScreen();
    expect(screen.queryByText(/secret|brand-new/)).toBeNull();
  });

  it("does not leave the camera while its picture is being sent", async () => {
    jest.mocked(publishOverWhip).mockResolvedValue({
      connection: { addEventListener: jest.fn() },
      close: jest.fn(),
    } as never);
    signIn(account("a"), "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    await screen.findByTestId("rtc-view");
    await fireEvent.press(screen.getByTestId("broadcast-start"));
    await screen.findByTestId("broadcast-sending");
    await fireEvent.press(screen.getByTestId("control-method-encoder"));
    expect(screen.getByTestId("broadcast-sending")).toBeOnTheScreen();
    expect(screen.queryByTestId("ingest-panel")).toBeNull();
  });

  it("shows an encoder's picture and the numbers before the start, with the camera off", async () => {
    const coming = clone(live.StreamSchema, STREAM);
    coming.studio = create(live.StreamStudioInfoSchema, { encoderConnected: true });
    coming.playback = create(live.PlaybackSchema, { hlsUrl: "https://media.example/abc.m3u8" });
    const a = account("a", coming);
    signIn(a, "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    expect(await screen.findByTestId("control-monitor")).toBeOnTheScreen();
    expect(await screen.findByTestId("control-health")).toBeOnTheScreen();
    expect(screen.getByTestId("control-go-live")).toBeOnTheScreen();
    expect(screen.queryByTestId("broadcast-panel")).toBeNull();
    expect(useBroadcast.getState().phase).toBe("idle");
    // The encoder has its key already: it is not read until the streamer asks for it.
    expect(a.calls).toEqual([]);
    await fireEvent.press(screen.getByTestId("ingest-open"));
    expect(await screen.findByTestId("ingest-panel")).toBeOnTheScreen();
    expect(a.calls).toEqual(["a:ingest"]);
  });

  it("ends the stream as the account that pressed it, once confirmed", async () => {
    const onAir = onAirStream({ encoderConnected: true });
    const a = account("a", onAir);
    signIn(a, "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    await fireEvent.press(await screen.findByTestId("control-end"));
    expect(a.calls).not.toContain("a:end");
    await act(async () => confirmed());
    expect(a.calls).toContain("a:end");
  });

  it("drops an end answered after the account was switched, and ends the camera with its account", async () => {
    const onAir = onAirStream({});
    const a = account("a", onAir);
    const b = account("b");
    signIn(a, "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    await screen.findByTestId("rtc-view");
    await fireEvent.press(await screen.findByTestId("control-end"));

    // The account leaves before the answer: its camera is let go, and nothing is shown under the next one.
    await act(async () => lifecycle.beforeLeave(currentAccount() as never));
    expect(mockTracks.video.stop).toHaveBeenCalled();
    expect(useBroadcast.getState().phase).toBe("idle");
    await act(async () => signIn(b, "session-b"));
    expect(b.calls).toEqual([]);
  });

  it("is not the control room of a stream that is someone else's", async () => {
    const other = create(live.StreamSchema, {
      ...STREAM,
      viewer: create(live.StreamViewerStateSchema, { isOwner: false }),
    });
    signIn(account("a", other), "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    expect(await screen.findByTestId("control-not-yours")).toBeOnTheScreen();
    expect(useBroadcast.getState().phase).toBe("idle");
  });
});

describe("the new stream form", () => {
  it("makes the stream as the account in use and goes to its control room", async () => {
    const a = account("a");
    signIn(a, "session-a");
    await show(<NewStreamScreen />);
    const title = await screen.findByTestId("form-title");
    await fireEvent.changeText(title, "  放課後ゲーム  ");
    await fireEvent.changeText(screen.getByTestId("form-tags"), "#ゲーム, 初見");
    await fireEvent.press(screen.getByTestId("chat-slow"));
    await fireEvent.press(await screen.findByTestId("chat-slow-30"));
    await fireEvent.press(screen.getByTestId("form-create"));
    expect(a.created).toHaveLength(1);
    expect(a.created[0]).toMatchObject({
      title: "放課後ゲーム",
      tags: ["ゲーム", "初見"],
      autoStart: true,
      lowLatency: true,
    });
    expect(a.created[0]?.scheduledAt).toBeUndefined();
    expect(a.created[0]?.chat).toMatchObject({ enabled: true, slowModeSeconds: 30 });
    expect(router.replace).toHaveBeenCalledWith("/studio/live/abc");
  });

  it("makes the stream on the channel picked when there are several", async () => {
    const a = account("a", STREAM, [
      { summary: { id: "c1", name: "ミナ", handle: "mina" } },
      { summary: { id: "c2", name: "ゲーム部", handle: "gameclub" } },
    ]);
    signIn(a, "session-a");
    await show(<NewStreamScreen />);
    await fireEvent.changeText(await screen.findByTestId("form-title"), "部活配信");
    await fireEvent.press(screen.getByTestId("form-channel"));
    await fireEvent.press(await screen.findByTestId("form-channel-c2"));
    await fireEvent.press(screen.getByTestId("form-create"));
    expect(a.created[0]).toMatchObject({ channelId: "c2" });
  });

  it("keeps what is typed while the stream is made, and saves it to that stream", async () => {
    const a = account("a");
    const chats: live.UpdateChatSettingsRequest[] = [];
    let made = () => {};
    const slow = {
      service: () => ({
        ...a.object.service(),
        createStream: (request: live.CreateStreamRequest) => {
          a.created.push(request);
          const summary = { ...STREAM.summary, title: request.title } as live.StreamSummary;
          return new Promise((resolve) => {
            made = () => resolve({ stream: { ...STREAM, summary } });
          });
        },
        updateChatSettings: async (request: live.UpdateChatSettingsRequest) => {
          chats.push(request);
          return {};
        },
      }),
    };
    signIn(a, "session-a");
    jest.mocked(api).mockReturnValue(slow as never);
    await show(<NewStreamScreen />);
    await fireEvent.changeText(await screen.findByTestId("form-title"), "歌枠");
    await fireEvent.press(screen.getByTestId("form-create"));
    await fireEvent.changeText(screen.getByTestId("form-description"), "リクエスト募集");
    await fireEvent.press(screen.getByTestId("chat-slow"));
    await fireEvent.press(await screen.findByTestId("chat-slow-30"));
    await act(async () => made());
    expect(router.replace).not.toHaveBeenCalled();
    expect(screen.getByTestId("form-description")).toHaveProp("value", "リクエスト募集");

    await fireEvent.press(screen.getByTestId("form-save"));
    expect(a.created).toHaveLength(1);
    expect(a.updated).toEqual([{ streamId: "s1", description: "リクエスト募集" }]);
    expect(chats).toHaveLength(1);
    expect(chats[0]).toMatchObject({ streamId: "s1", chat: { slowModeSeconds: 30 } });
  });

  it("does not open the control room of a stream another account switched in meanwhile", async () => {
    const a = account("a");
    const b = account("b");
    let release: () => void = () => {};
    const slow = {
      service: () => ({
        ...a.object.service(),
        createStream: () =>
          new Promise((resolve) => {
            release = () => resolve({ stream: STREAM });
          }),
      }),
    };
    jest.mocked(api).mockReturnValue(slow as never);
    useSessionStore.setState({
      state: { status: "signedIn", sessionId: "session-a", me: {} } as never,
    });
    await show(<NewStreamScreen />);
    await fireEvent.changeText(await screen.findByTestId("form-title"), "雑談");
    await fireEvent.press(screen.getByTestId("form-create"));
    await act(async () => signIn(b, "session-b"));
    await act(async () => release());
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("needs a title, and a channel", async () => {
    signIn(account("a"), "session-a");
    await show(<NewStreamScreen />);
    await screen.findByTestId("form-title");
    expect(screen.getByTestId("form-create")).toBeDisabled();
  });
});

describe("editing a stream", () => {
  const planned = create(live.StreamSchema, {
    ...STREAM,
    summary: create(live.StreamSummarySchema, {
      id: "s1",
      shortId: "abc",
      title: "まったり雑談",
      status: live.StreamStatus.UPCOMING,
      visibility: common.Visibility.PUBLIC,
    }),
  });

  it("sends only what was changed, and goes back", async () => {
    const a = account("a", planned);
    signIn(a, "session-a");
    await show(<EditStreamScreen streamId="abc" />);
    const title = await screen.findByTestId("form-title");
    expect(screen.getByTestId("form-save")).toBeDisabled();
    expect(jest.mocked(usePreventRemove).mock.lastCall?.[0]).toBe(false);
    await fireEvent.changeText(title, "歌枠");
    expect(jest.mocked(usePreventRemove).mock.lastCall?.[0]).toBe(true);
    await fireEvent.press(screen.getByTestId("form-save"));
    expect(a.updated).toEqual([{ streamId: "s1", title: "歌枠" }]);
    expect(jest.mocked(usePreventRemove).mock.lastCall?.[0]).toBe(false);
    expect(router.back).toHaveBeenCalled();
  });

  it("keeps what is typed while a save is on its way, and stays to save it", async () => {
    const a = account("a", planned);
    let answer = () => {};
    const slow = {
      service: () => ({
        ...a.object.service(),
        updateStream: (request: live.UpdateStreamRequest) => {
          a.updated.push(request);
          const summary = create(live.StreamSummarySchema, {
            id: "s1",
            shortId: "abc",
            title: request.title,
            status: live.StreamStatus.UPCOMING,
            visibility: common.Visibility.PUBLIC,
          });
          return new Promise((resolve) => {
            answer = () => resolve({ stream: create(live.StreamSchema, { ...planned, summary }) });
          });
        },
      }),
    };
    signIn(a, "session-a");
    jest.mocked(api).mockReturnValue(slow as never);
    await show(<EditStreamScreen streamId="abc" />);
    await fireEvent.changeText(await screen.findByTestId("form-title"), "歌枠");
    await fireEvent.press(screen.getByTestId("form-save"));
    await fireEvent.changeText(screen.getByTestId("form-description"), "リクエスト募集");
    await act(async () => answer());
    expect(router.back).not.toHaveBeenCalled();
    expect(screen.getByTestId("form-description")).toHaveProp("value", "リクエスト募集");
    await fireEvent.press(screen.getByTestId("form-save"));
    expect(a.updated).toEqual([
      { streamId: "s1", title: "歌枠" },
      { streamId: "s1", description: "リクエスト募集" },
    ]);
  });

  it("follows the stream while the form is open: narrowed elsewhere, then on air", async () => {
    const a = account("a", planned);
    signIn(a, "session-a");
    const queryClient = testQueryClient();
    await show(<EditStreamScreen streamId="abc" />, true, queryClient);
    await fireEvent.changeText(await screen.findByTestId("form-title"), "歌枠");
    expect(screen.getByTestId("form-scheduled")).toBeOnTheScreen();
    await act(async () => {
      queryClient.setQueryData(
        liveKeys.stream("abc"),
        create(live.StreamSchema, {
          ...planned,
          summary: create(live.StreamSummarySchema, {
            id: "s1",
            shortId: "abc",
            title: "まったり雑談",
            status: live.StreamStatus.LIVE,
            visibility: common.Visibility.FRIENDS,
          }),
        }),
      );
    });
    expect(await screen.findByText("ともだち限定")).toBeOnTheScreen();
    expect(screen.queryByTestId("form-scheduled")).not.toBeOnTheScreen();
    expect(screen.getByTestId("form-title")).toHaveProp("value", "歌枠");
    await fireEvent.press(screen.getByTestId("form-save"));
    expect(a.updated).toEqual([{ streamId: "s1", title: "歌枠" }]);
  });

  it("shows nothing of a save whose account was left meanwhile", async () => {
    const a = account("a", planned);
    let answer = () => {};
    const slow = {
      service: () => ({
        ...a.object.service(),
        updateStream: () =>
          new Promise((resolve) => {
            answer = () => resolve({ stream: planned });
          }),
      }),
    };
    signIn(a, "session-a");
    jest.mocked(api).mockReturnValue(slow as never);
    await show(<EditStreamScreen streamId="abc" />);
    await fireEvent.changeText(await screen.findByTestId("form-title"), "歌枠");
    await fireEvent.press(screen.getByTestId("form-save"));
    const b = account("b");
    await act(async () => signIn(b, "session-b"));
    await act(async () => answer());
    expect(b.updated).toEqual([]);
    expect(router.back).not.toHaveBeenCalled();
  });

  it("narrows who may watch to a circle", async () => {
    const a = account("a", planned);
    signIn(a, "session-a");
    await show(<EditStreamScreen streamId="abc" />);
    await fireEvent.press(await screen.findByTestId("form-visibility"));
    await fireEvent.press(await screen.findByTestId(`form-visibility-${common.Visibility.CIRCLE}`));
    // Without the circle there is no audience to save.
    expect(screen.getByTestId("form-save")).toBeDisabled();
    await fireEvent.press(await screen.findByTestId("editor-circle"));
    await fireEvent.press(await screen.findByTestId("editor-circle-k1"));
    await fireEvent.press(screen.getByTestId("form-save"));
    expect(a.updated).toEqual([
      { streamId: "s1", visibility: common.Visibility.CIRCLE, circleId: "k1" },
    ]);
  });

  it("offers a stream that is over its words and audience, and nothing of its broadcast", async () => {
    const over = create(live.StreamSchema, {
      ...planned,
      summary: create(live.StreamSummarySchema, {
        id: "s1",
        title: "歌枠",
        status: live.StreamStatus.ENDED,
        visibility: common.Visibility.PUBLIC,
      }),
    });
    signIn(account("a", over), "session-a");
    await show(<EditStreamScreen streamId="abc" />);
    expect(await screen.findByTestId("form-visibility")).toBeOnTheScreen();
    for (const id of ["form-tags", "form-category", "form-scheduled", "form-gifts", "chat-enabled"])
      expect(screen.queryByTestId(id)).not.toBeOnTheScreen();
  });

  it("offers nothing open to everyone to an account that may not post to everyone", async () => {
    const a = account("a");
    signIn(a, "session-a");
    useSessionStore.setState({
      state: {
        status: "signedIn",
        sessionId: "session-a",
        me: { user: { id: "u" }, publicPostingLimited: true, minor: true },
      } as never,
    });
    await show(<NewStreamScreen />);
    await fireEvent.press(await screen.findByTestId("form-visibility"));
    expect(
      await screen.findByTestId(`form-visibility-${common.Visibility.FOLLOWERS}`),
    ).toBeOnTheScreen();
    expect(
      screen.queryByTestId(`form-visibility-${common.Visibility.PUBLIC}`),
    ).not.toBeOnTheScreen();
  });

  it("offers to try again when the stream could not be read, here and in the control room", async () => {
    const a = account("a", planned);
    const failing = {
      service: () => ({
        ...a.object.service(),
        getStream: () => Promise.reject(new Error("offline")),
      }),
    };
    signIn(a, "session-a");
    jest.mocked(api).mockReturnValue(failing as never);
    const edit = await show(<EditStreamScreen streamId="abc" />, false);
    expect(await screen.findByTestId("stream-edit-error-retry")).toBeOnTheScreen();
    await edit.unmount();
    await show(<ControlRoomScreen streamId="abc" />, false);
    expect(await screen.findByTestId("control-error-retry")).toBeOnTheScreen();
    expect(screen.queryByTestId("control-not-yours")).not.toBeOnTheScreen();
  });

  it("tells a locked account, and only one, what its audiences come down to", async () => {
    signIn(account("a", planned), "session-a");
    const open = await show(<EditStreamScreen streamId="abc" />);
    await screen.findByTestId("form-visibility");
    expect(screen.queryByTestId("locked-note")).not.toBeOnTheScreen();
    await open.unmount();
    const a = account("a", planned);
    const locked = {
      service: () => ({
        ...a.object.service(),
        getFollowSettings: async () => ({ settings: { locked: true } }),
      }),
    };
    jest.mocked(api).mockReturnValue(locked as never);
    await show(<EditStreamScreen streamId="abc" />);
    expect(await screen.findByTestId("locked-note")).toBeOnTheScreen();
  });

  it("is not for a stream that is someone else's", async () => {
    const other = create(live.StreamSchema, {
      ...planned,
      viewer: create(live.StreamViewerStateSchema, { isOwner: false }),
    });
    signIn(account("a", other), "session-a");
    await show(<EditStreamScreen streamId="abc" />);
    expect(await screen.findByText("この配信のコントロールルームは開けないよ")).toBeOnTheScreen();
  });
});

test("opens channel creation and reloads the channels on return", async () => {
  const channels: { summary: { id: string; name: string; handle: string } }[] = [];
  const a = account("a", STREAM, channels);
  signIn(a, "session-a");
  await show(<NewStreamScreen />);

  await fireEvent.press(await screen.findByTestId("live-create-channel"));
  expect(router.push).toHaveBeenCalledWith("/studio/channels/new");

  channels.push({ summary: { id: "c1", name: "ミナ", handle: "mina" } });
  await act(async () => {
    jest.mocked(useFocusEffect).mock.lastCall?.[0]();
  });
  expect(await screen.findByTestId("form-title")).toBeOnTheScreen();
});
