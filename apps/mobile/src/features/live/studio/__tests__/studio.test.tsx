import { clone } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, create, live, social } from "@tokuly/api";
import { liveKeys } from "@tokuly/core/live";
import { publishOverWhip } from "@tokuly/webrtc/session";
import { router, useFocusEffect, usePreventRemove } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { copyAndSay } from "#/lib/clipboard";
import i18n from "#/lib/i18n";
import { useHiddenFromCapture } from "#/platform/capture";
import { clearOfKeyboard, keyboardUp } from "#/testing/keyboard";
import { answerConfirm } from "#/testing/overlays";
import { buttonsIn } from "#/testing/places";
import { testQueryClient } from "#/testing/query";
import lifecycle from "../../lifecycle";
import { closeBroadcast, useBroadcast } from "../broadcast";
import { ControlRoomScreen } from "../control-room-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
  useFocusEffect: jest.fn(),
  usePreventRemove: jest.fn(),
  // The bar's button opens the menu: drawn with the screen.
  Stack: {
    Screen: ({ options }: { options: { headerRight?(): unknown } }) =>
      options.headerRight?.() ?? null,
  },
}));
jest.mock("#/lib/clipboard", () => ({ canCopy: () => true, copyAndSay: jest.fn() }));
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
const mockScreen = { inFront: true, looking: new Set<() => void>() };
jest.mock("#/lib/screen-in-front", () => ({
  useScreenInFront: () => {
    const { useEffect, useState } = require("react");
    const [inFront, setInFront] = useState(mockScreen.inFront);
    useEffect(() => {
      const look = () => setInFront(mockScreen.inFront);
      mockScreen.looking.add(look);
      return () => {
        mockScreen.looking.delete(look);
      };
    }, []);
    return inFront;
  },
}));
/** Another screen opens over the one under test, or goes again. */
const inFront = (now: boolean) =>
  act(async () => {
    mockScreen.inFront = now;
    for (const look of mockScreen.looking) look();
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
function onAirStream(
  studio: Pick<Partial<live.StreamStudioInfo>, "encoderConnected" | "encoderRefusedAt">,
) {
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
  /** The channel's newest stream; `stream` is what every id answers with. */
  last: live.Stream | null = null,
) {
  const calls: string[] = [];
  const created: live.CreateStreamRequest[] = [];
  const updated: live.UpdateStreamRequest[] = [];
  const chats: live.UpdateChatSettingsRequest[] = [];
  /** What the answer to an update waits for. */
  const held = { until: Promise.resolve() };
  const object = {
    service: () => ({
      getStream: async ({ streamId }: { streamId: string }) => ({
        stream: last && streamId === last.summary?.id ? last : stream,
      }),
      listChannelStreams: async () => ({ streams: last ? [last.summary] : [] }),
      startStream: async () => {
        calls.push(`${name}:start`);
        return { stream: onAirStream({ encoderConnected: true }) };
      },
      updateChatSettings: async (request: live.UpdateChatSettingsRequest) => {
        chats.push(request);
        return { chat: request.chat };
      },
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
        await held.until;
        return { stream };
      },
      getFollowSettings: async () => ({ settings: { locked: false } }),
      listCircles: async () => ({
        circles: [{ id: "k1", kind: social.CircleKind.CUSTOM, name: "部活", emoji: "🎸" }],
      }),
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
  return { object, calls, created, updated, chats, held };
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

/** Sending works; answers with what closes the connection. */
function sendingWorks() {
  const close = jest.fn();
  const connection = { connectionState: "connected", addEventListener: jest.fn() };
  jest.mocked(publishOverWhip).mockResolvedValue({ connection, close } as never);
  return { close, connection };
}

const open = (id: string) => fireEvent.press(screen.getByTestId(id));
/** What a place says once the answers on their way are in. */
const reads = (id: string, text: string | RegExp) =>
  waitFor(() => expect(screen.getByTestId(id)).toHaveTextContent(text));
const CONTROLS = ["broadcast-mute", "broadcast-flip", "stage-action"];
/** Where the controls stand: the same in every state. */
const controls = () => buttonsIn("stage").filter((id) => CONTROLS.includes(id));

describe("a new stream", () => {
  it("opens on the camera, is made with the press and goes on air on the same screen", async () => {
    const { close } = sendingWorks();
    const a = account("a");
    signIn(a, "session-a");
    await show(<ControlRoomScreen />);

    expect(await screen.findByTestId("rtc-view")).toBeOnTheScreen();
    // A title that can stay, the audience, and a line that says that nothing goes out yet.
    expect(screen.getByTestId("form-title")).toHaveProp("value", "ミナの配信");
    await reads("stage-audience", "みんな");
    await reads("stage-note", i18n.t("live:stage.note.before"));
    await reads("stage-action", /配信をはじめる.*みんな/);
    expect(a.calls).toEqual([]);
    expect(publishOverWhip).not.toHaveBeenCalled();
    expect(controls()).toEqual(CONTROLS);

    await open("stage-action");
    expect(a.calls).toEqual(["a:create", "a:ingest", "a:start"]);
    expect(a.created[0]).toMatchObject({
      channelId: "c1",
      title: "ミナの配信",
      visibility: common.Visibility.PUBLIC,
    });
    expect(publishOverWhip).toHaveBeenCalledWith(
      "https://media.example/whip",
      "secret",
      expect.anything(),
      expect.any(AbortSignal),
    );
    await reads("stage-note", i18n.t("live:stage.note.onAirPhone"));
    await reads("stage-action", i18n.t("live:control.end"));
    expect(controls()).toEqual(CONTROLS);
    // The camera was never let go of in between.
    expect(mockTracks.video.stop).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("starts with the settings of the last stream, but not its words or audience", async () => {
    const last = clone(live.StreamSchema, STREAM);
    last.dvrEnabled = false;
    last.description = "ともだち向け";
    last.summary = create(live.StreamSummarySchema, {
      id: "s0",
      visibility: common.Visibility.FRIENDS,
    });
    last.chat = create(live.ChatSettingsSchema, { enabled: true, slowModeSeconds: 30 });
    const a = account("a", STREAM, undefined, last);
    sendingWorks();
    signIn(a, "session-a");
    await show(<ControlRoomScreen />);
    await screen.findByTestId("rtc-view");
    await open("stage-action");
    expect(a.created[0]).toMatchObject({
      dvrEnabled: false,
      description: "",
      visibility: common.Visibility.PUBLIC,
      chat: { slowModeSeconds: 30 },
    });
  });

  it("takes the title, the audience and the settings chosen on the screen", async () => {
    const a = account("a");
    sendingWorks();
    signIn(a, "session-a");
    await show(<ControlRoomScreen />);
    await screen.findByTestId("rtc-view");
    await fireEvent.changeText(screen.getByTestId("form-title"), "  放課後ゲーム  ");
    await open("stage-audience");
    await fireEvent.press(await screen.findByTestId("audience-followers"));
    await open("audience-done");
    await reads("stage-action", /フォロワー/);
    await open("stage-settings-open");
    await fireEvent.changeText(await screen.findByTestId("form-tags"), "#ゲーム, 初見");
    await open("chat-slow");
    await fireEvent.press(await screen.findByTestId("chat-slow-30"));
    await open("settings-done");
    // Nothing was made for it yet.
    expect(a.calls).toEqual([]);
    await open("stage-action");
    expect(a.created[0]).toMatchObject({
      title: "放課後ゲーム",
      tags: ["ゲーム", "初見"],
      visibility: common.Visibility.FOLLOWERS,
      chat: { enabled: true, slowModeSeconds: 30 },
    });
  });

  it("is made on the channel picked when there are several", async () => {
    const a = account("a", STREAM, [
      { summary: { id: "c1", name: "ミナ", handle: "mina" } },
      { summary: { id: "c2", name: "ゲーム部", handle: "gameclub" } },
    ]);
    sendingWorks();
    signIn(a, "session-a");
    await show(<ControlRoomScreen />);
    await screen.findByTestId("rtc-view");
    await open("stage-settings-open");
    await fireEvent.press(await screen.findByTestId("form-channel"));
    await fireEvent.press(await screen.findByTestId("form-channel-c2"));
    expect(await screen.findByDisplayValue("ゲーム部の配信")).toBeOnTheScreen();
    await open("settings-done");
    // Not before the settings of that channel's last stream are there.
    await waitFor(() => expect(screen.getByTestId("stage-action")).toBeEnabled());
    await open("stage-action");
    expect(a.created[0]).toMatchObject({ channelId: "c2" });
  });

  it("is not sent anywhere once another account was switched in", async () => {
    const a = account("a");
    const b = account("b");
    let release = () => {};
    const slow = {
      service: () => ({
        ...a.object.service(),
        createStream: () =>
          new Promise((resolve) => {
            release = () => resolve({ stream: STREAM });
          }),
      }),
    };
    signIn(a, "session-a");
    jest.mocked(api).mockReturnValue(slow as never);
    await show(<ControlRoomScreen />);
    await screen.findByTestId("rtc-view");
    await open("stage-action");
    await act(async () => signIn(b, "session-b"));
    await act(async () => release());
    expect(publishOverWhip).not.toHaveBeenCalled();
    expect(b.calls).toEqual([]);
  });

  it("needs a channel: opens channel creation and reads the channels again on return", async () => {
    const channels: { summary: { id: string; name: string; handle: string } }[] = [];
    signIn(account("a", STREAM, channels), "session-a");
    await show(<ControlRoomScreen />);
    await fireEvent.press(await screen.findByTestId("no-channel-create"));
    expect(router.push).toHaveBeenCalledWith("/studio/channels/new");
    channels.push({ summary: { id: "c1", name: "ミナ", handle: "mina" } });
    await act(async () => {
      jest.mocked(useFocusEffect).mock.lastCall?.[0]();
    });
    expect(await screen.findByTestId("form-title")).toBeOnTheScreen();
  });
});

describe("going on air", () => {
  it("asks again until the picture has reached the server", async () => {
    sendingWorks();
    const a = account("a");
    let refusals = 1;
    const late = {
      service: () => ({
        ...a.object.service(),
        startStream: async () => {
          if (refusals-- > 0)
            throw new ConnectError("wait", Code.FailedPrecondition, {
              "x-tokuly-error": "ENCODER_NOT_CONNECTED",
            });
          a.calls.push("a:start");
          return { stream: onAirStream({ encoderConnected: true }) };
        },
      }),
    };
    signIn(a, "session-a");
    jest.mocked(api).mockReturnValue(late as never);
    await show(<ControlRoomScreen streamId="abc" />);
    await screen.findByTestId("rtc-view");
    await open("stage-action");
    await reads("stage-note", i18n.t("live:stage.note.connecting"));
    await waitFor(() => expect(a.calls).toContain("a:start"), { timeout: 3000 });
  });

  it("sends nothing on when the stream could not be started, and says why in its room", async () => {
    const { close } = sendingWorks();
    const a = account("a");
    const failing = {
      service: () => ({
        ...a.object.service(),
        startStream: () => Promise.reject(new Error("offline")),
      }),
    };
    signIn(a, "session-a");
    jest.mocked(api).mockReturnValue(failing as never);
    await show(<ControlRoomScreen streamId="abc" />);
    await screen.findByTestId("rtc-view");
    await open("stage-action");
    expect(close).toHaveBeenCalled();
    expect(useBroadcast.getState().phase).toBe("ready");
    expect(screen.getByTestId("stage-note")).toHaveProp("accessibilityRole", "alert");
    expect(controls()).toEqual(CONTROLS);
    expect(screen.getByTestId("stage-action")).toBeEnabled();
  });

  it("says that the connection was lost, and sends again with the same button", async () => {
    const { connection } = sendingWorks();
    const a = account("a");
    signIn(a, "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    await screen.findByTestId("rtc-view");
    await open("stage-action");
    connection.connectionState = "failed";
    await act(async () => connection.addEventListener.mock.calls[0]?.[1]());
    await reads("stage-note", i18n.t("live:publish.lost"));
    expect(controls()).toEqual(CONTROLS);
    await open("stage-action");
    expect(publishOverWhip).toHaveBeenCalledTimes(2);
  });

  it("does not leave the camera while its picture is being sent", async () => {
    sendingWorks();
    signIn(account("a"), "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    await screen.findByTestId("rtc-view");
    await open("stage-action");
    await open("stage-source-encoder");
    expect(screen.getByTestId("rtc-view")).toBeOnTheScreen();
    expect(screen.queryByTestId("ingest-open")).toBeNull();
  });
});

describe("the control room", () => {
  it("gives the encoder's key only when asked, replaces it after a question, and lets go of it", async () => {
    const a = account("a");
    signIn(a, "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    await screen.findByTestId("rtc-view");
    await open("stage-source-encoder");
    expect(useBroadcast.getState().phase).toBe("idle");
    expect(a.calls).toEqual([]);
    expect(useHiddenFromCapture).not.toHaveBeenCalled();
    await open("ingest-open");
    expect(await screen.findByTestId("ingest-server")).toHaveTextContent(
      "rtmp://media.example/live",
    );
    expect(screen.queryByText(/secret/)).toBeNull();
    await open("ingest-key-show");
    await reads("ingest-key", "secret");
    expect(useHiddenFromCapture).toHaveBeenCalled();
    // Copied as a secret: Android's own preview of the clipboard shows dots.
    await open("ingest-key-copy");
    expect(copyAndSay).toHaveBeenLastCalledWith(
      "secret",
      "live:secret.copied",
      expect.objectContaining({ secret: true }),
    );
    await open("ingest-server-copy");
    expect(jest.mocked(copyAndSay).mock.lastCall?.[2]).toMatchObject({ secret: false });

    await open("ingest-rotate");
    expect(a.calls).toEqual(["a:ingest"]);
    await act(async () => confirmed());
    expect(a.calls).toEqual(["a:ingest", "a:rotate"]);
    await reads("ingest-key", "brand-new");

    // Another screen over it: the panel goes, and is masked again when it is back.
    await inFront(false);
    expect(screen.queryByTestId("ingest-panel")).toBeNull();
    await inFront(true);
    expect(await screen.findByTestId("ingest-panel")).toBeOnTheScreen();
    expect(screen.queryByText(/secret|brand-new/)).toBeNull();
    await open("ingest-close");
    expect(screen.queryByTestId("ingest-panel")).toBeNull();
  });

  it("makes a new stream for its key alone, and starts nothing", async () => {
    const a = account("a");
    signIn(a, "session-a");
    await show(<ControlRoomScreen />);
    await screen.findByTestId("rtc-view");
    await open("stage-source-encoder");
    expect(screen.getByTestId("stage-action")).toBeDisabled();
    await open("ingest-open");
    expect(await screen.findByTestId("ingest-panel")).toBeOnTheScreen();
    expect(a.calls).toEqual(["a:create", "a:ingest"]);
  });

  it("shows an encoder's picture before the start, with the camera off", async () => {
    const coming = clone(live.StreamSchema, STREAM);
    coming.studio = create(live.StreamStudioInfoSchema, { encoderConnected: true });
    coming.playback = create(live.PlaybackSchema, { hlsUrl: "https://media.example/abc.m3u8" });
    const a = account("a", coming);
    signIn(a, "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    expect(await screen.findByTestId("control-monitor")).toBeOnTheScreen();
    expect(screen.queryByTestId("rtc-view")).toBeNull();
    expect(useBroadcast.getState().phase).toBe("idle");
    // The encoder has its key already: it is not read until the streamer asks for it.
    expect(a.calls).toEqual([]);
    await open("stage-action");
    expect(a.calls).toEqual(["a:start"]);
    await open("stage-menu");
    await fireEvent.press(await screen.findByTestId("sheet-ingest-open"));
    expect(await screen.findByTestId("ingest-panel")).toBeOnTheScreen();
    expect(a.calls).toEqual(["a:start", "a:ingest"]);
  });

  it("says that another encoder was refused, where it says what is happening", async () => {
    const refusedAt = timestampFromMs(Date.now());
    signIn(account("a", onAirStream({ encoderConnected: true, encoderRefusedAt: refusedAt })), "s");
    await show(<ControlRoomScreen streamId="abc" />);
    await reads("stage-note", i18n.t("live:stage.note.encoderSecond"));
    expect(screen.getByTestId("stage-action")).toBeEnabled();
  });

  it("ends the stream as the account that pressed it, once confirmed", async () => {
    const a = account("a", onAirStream({ encoderConnected: true }));
    signIn(a, "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    expect(await screen.findByTestId("control-health")).toBeOnTheScreen();
    await open("stage-action");
    expect(a.calls).not.toContain("a:end");
    await act(async () => confirmed());
    expect(a.calls).toContain("a:end");
  });

  it("drops an end answered after the account was switched, and ends the camera with its account", async () => {
    const a = account("a", onAirStream({}));
    const b = account("b");
    signIn(a, "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    await screen.findByTestId("rtc-view");
    await open("stage-menu");
    await fireEvent.press(await screen.findByTestId("sheet-control-end"));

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

  it("offers to try again when the stream could not be read", async () => {
    const a = account("a");
    const failing = {
      service: () => ({
        ...a.object.service(),
        getStream: () => Promise.reject(new Error("offline")),
      }),
    };
    signIn(a, "session-a");
    jest.mocked(api).mockReturnValue(failing as never);
    await show(<ControlRoomScreen streamId="abc" />, false);
    expect(await screen.findByTestId("control-error-retry")).toBeOnTheScreen();
    expect(screen.queryByTestId("control-not-yours")).not.toBeOnTheScreen();
  });
});

describe("changing a stream that exists", () => {
  const summaryOf = (over: Partial<live.StreamSummary>) =>
    create(live.StreamSummarySchema, {
      id: "s1",
      shortId: "abc",
      title: "まったり雑談",
      status: live.StreamStatus.UPCOMING,
      visibility: common.Visibility.PUBLIC,
      ...(over as object),
    });
  const planned = create(live.StreamSchema, { ...STREAM, summary: summaryOf({}) });

  it("saves the title once it is written, and only the title", async () => {
    const a = account("a", planned);
    signIn(a, "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    const title = await screen.findByTestId("form-title");
    expect(jest.mocked(usePreventRemove).mock.lastCall?.[0]).toBe(false);
    await fireEvent.changeText(title, "歌枠");
    expect(jest.mocked(usePreventRemove).mock.lastCall?.[0]).toBe(true);
    await fireEvent(title, "endEditing");
    expect(a.updated).toEqual([{ streamId: "s1", title: "歌枠" }]);
  });

  it("keeps the name it has when the title is emptied", async () => {
    const a = account("a", planned);
    signIn(a, "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    const title = await screen.findByTestId("form-title");
    await fireEvent.changeText(title, " ");
    await fireEvent(title, "endEditing");
    expect(title).toHaveProp("value", "まったり雑談");
    expect(a.updated).toEqual([]);
  });

  it("keeps the field of the chat above the keyboard", async () => {
    const away = keyboardUp(337);
    signIn(account("a", onAirStream({ encoderConnected: true })), "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    await fireEvent.press(await screen.findByTestId("control-pane-chat"));
    await screen.findByTestId("live-chat");
    expect(clearOfKeyboard("live-chat")).toHaveStyle({ paddingBottom: 337 });
    away();
  });

  it("saves the settings that were changed, the chat's among them, on air as well", async () => {
    const a = account("a", onAirStream({ encoderConnected: true }));
    signIn(a, "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    await screen.findByTestId("stage");
    await open("stage-settings-open");
    expect(await screen.findByTestId("settings-done")).toBeDisabled();
    // It is on air: a planned start is of no use any more.
    expect(screen.queryByTestId("form-scheduled")).not.toBeOnTheScreen();
    await fireEvent.changeText(screen.getByTestId("form-description"), "リクエスト募集");
    await open("chat-slow");
    await fireEvent.press(await screen.findByTestId("chat-slow-30"));
    await open("settings-done");
    expect(a.updated).toEqual([{ streamId: "s1", description: "リクエスト募集" }]);
    expect(a.chats).toHaveLength(1);
    expect(a.chats[0]).toMatchObject({ streamId: "s1", chat: { slowModeSeconds: 30 } });
  });

  it("keeps the settings open with what was typed while they were being saved", async () => {
    const a = account("a", planned);
    signIn(a, "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    await screen.findByTestId("stage");
    await open("stage-settings-open");
    const words = await screen.findByTestId("form-description");
    await fireEvent.changeText(words, "リクエスト募集");
    let answer = () => {};
    a.held.until = new Promise((resolve) => {
      answer = resolve;
    });
    await open("settings-done");
    expect(a.updated).toEqual([{ streamId: "s1", description: "リクエスト募集" }]);
    await fireEvent.changeText(words, "リクエスト募集、歌も");
    await act(async () => answer());
    expect(screen.getByTestId("form-description")).toHaveDisplayValue("リクエスト募集、歌も");
    await open("settings-done");
    await waitFor(() => expect(screen.queryByTestId("form-description")).toBeNull());
    expect(a.updated.at(-1)).toEqual({ streamId: "s1", description: "リクエスト募集、歌も" });
  });

  it("follows the stream while the title is written: narrowed elsewhere meanwhile", async () => {
    const a = account("a", planned);
    signIn(a, "session-a");
    const queryClient = testQueryClient();
    await show(<ControlRoomScreen streamId="abc" />, true, queryClient);
    const title = await screen.findByTestId("form-title");
    await fireEvent.changeText(title, "歌枠");
    await act(async () => {
      queryClient.setQueryData(
        liveKeys.stream("abc"),
        create(live.StreamSchema, {
          ...planned,
          summary: summaryOf({ visibility: common.Visibility.FRIENDS }),
        }),
      );
    });
    await reads("stage-audience", "ともだち");
    expect(title).toHaveProp("value", "歌枠");
    await fireEvent(title, "endEditing");
    expect(a.updated).toEqual([{ streamId: "s1", title: "歌枠" }]);
  });

  it("narrows who may watch to a circle", async () => {
    const a = account("a", planned);
    signIn(a, "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    await screen.findByTestId("stage");
    await open("stage-audience");
    await fireEvent.press(await screen.findByTestId("audience-circle"));
    await fireEvent.press(await screen.findByTestId("audience-list"));
    await fireEvent.press(await screen.findByTestId("audience-list-k1"));
    await open("audience-done");
    expect(a.updated).toEqual([
      { streamId: "s1", visibility: common.Visibility.CIRCLE, circleId: "k1" },
    ]);
  });

  it("offers a stream that is over its words and audience, and nothing of its broadcast", async () => {
    const over = create(live.StreamSchema, {
      ...planned,
      summary: summaryOf({
        status: live.StreamStatus.ENDED,
        startedAt: timestampFromMs(1000),
      }),
    });
    signIn(account("a", over), "session-a");
    await show(<ControlRoomScreen streamId="abc" />);
    expect(await screen.findByTestId("stage-audience")).toBeOnTheScreen();
    expect(controls()).toEqual(CONTROLS);
    expect(useBroadcast.getState().phase).toBe("idle");
    await open("stage-settings-open");
    expect(await screen.findByTestId("form-description")).toBeOnTheScreen();
    for (const id of ["form-tags", "form-category", "form-scheduled", "form-gifts", "chat-enabled"])
      expect(screen.queryByTestId(id)).not.toBeOnTheScreen();
  });

  it("tells a locked account, and only one, what its audiences come down to", async () => {
    const a = account("a", planned);
    signIn(a, "session-a");
    const first = await show(<ControlRoomScreen streamId="abc" />);
    await screen.findByTestId("stage");
    await open("stage-audience");
    await screen.findByTestId("audience-done");
    expect(screen.queryByTestId("locked-note")).not.toBeOnTheScreen();
    await first.unmount();
    const locked = {
      service: () => ({
        ...a.object.service(),
        getFollowSettings: async () => ({ settings: { locked: true } }),
      }),
    };
    jest.mocked(api).mockReturnValue(locked as never);
    await show(<ControlRoomScreen streamId="abc" />);
    await screen.findByTestId("stage");
    await open("stage-audience");
    expect(await screen.findByTestId("locked-note")).toBeOnTheScreen();
  });
});
