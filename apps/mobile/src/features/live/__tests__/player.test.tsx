import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, live } from "@tokuly/api";
import { watchOverWhep } from "@tokuly/webrtc/session";
import { CONNECTS_WITHIN_MS, PICTURE_WITHIN_MS } from "@tokuly/webrtc/ways";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { giveBackVoice, takeVoice } from "#/lib/livekit";
import { LivePlayer } from "../player";

const mockListeners = new Map<string, (event: unknown) => void>();
const mockPlayer = {
  addListener: (name: string, listener: (event: unknown) => void) => {
    mockListeners.set(name, listener);
    return { remove: () => {} };
  },
  replaceAsync: jest.fn(async (_source: { uri: string }) => {}),
  play: jest.fn(),
  pause: jest.fn(),
  currentTime: 0,
  currentLiveTimestamp: null,
  currentOffsetFromLive: null as number | null,
  maxResolution: null,
};
jest.mock("@tokuly/webrtc/session", () => ({ watchOverWhep: jest.fn() }));
let mockArrived: (() => void) | undefined;
jest.mock("@livekit/react-native-webrtc", () => ({
  RTCView: ({ onDimensionsChange }: { onDimensionsChange(): void }) => {
    mockArrived = onDimensionsChange;
    return null;
  },
}));
jest.mock("expo-crypto", () => ({ randomUUID: () => require("node:crypto").randomUUID() }));
jest.mock("expo-video", () => ({ VideoView: () => null, useVideoPlayer: () => mockPlayer }));

const size = (width: number, height: number) => ({ width, height });
const tell = (name: string, event: unknown) => act(async () => mockListeners.get(name)?.(event));
const loaded = (...sizes: { width: number; height: number }[]) =>
  tell("sourceLoad", {
    availableVideoTracks: sizes.map((one) => ({ size: one })),
    availableAudioTracks: [{}],
  });
const playlist = (...sizes: string[]) =>
  jest
    .spyOn(globalThis, "fetch")
    .mockImplementation(
      async () =>
        new Response(
          `#EXTM3U\n${sizes.map((one) => `#EXT-X-STREAM-INF:BANDWIDTH=1,RESOLUTION=${one}\n${one}.m3u8\n`).join("")}`,
        ),
    );

const watch = (
  hasLowerQualities = true,
  more: Partial<Record<"whepUrl" | "dvrUrl", string>> & { dvrWindowSeconds?: number } = {},
  lowLatency = false,
  ageMs = 120_000,
) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 400, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <LivePlayer
        playback={create(live.PlaybackSchema, {
          hlsUrl: "https://a.test/index.m3u8",
          hasLowerQualities,
          ...more,
        })}
        startedAtMs={Date.now() - ageMs}
        lowLatency={lowLatency}
        onSessionLost={() => {}}
      />
    </SafeAreaProvider>,
  );

beforeEach(() => {
  jest.useFakeTimers();
  mockPlayer.replaceAsync.mockClear();
  mockPlayer.maxResolution = null;
  mockPlayer.currentOffsetFromLive = null;
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test("who came before the lower qualities were made is told, and gets them once they are", async () => {
  playlist("1280x720");
  await watch();
  await loaded(size(1280, 720));
  await tell("statusChange", { status: "readyToPlay" });
  await fireEvent.press(screen.getByTestId("live-settings"));
  expect(screen.getByTestId("sheet-quality")).toBeDisabled();
  expect(screen.getByTestId("sheet-quality")).toHaveTextContent(/準備中|Not ready/);

  playlist("1280x720", "426x240");
  await act(async () => jest.advanceTimersByTimeAsync(5_000));
  await waitFor(() => expect(screen.getByTestId("sheet-quality")).toBeEnabled());
  // The picture that runs was not stopped for them.
  expect(mockPlayer.replaceAsync).toHaveBeenCalledTimes(1);
});

test("a picture that stands still in its one quality opens again, one that runs does not", async () => {
  await watch();
  await loaded(size(1280, 720));
  await tell("statusChange", { status: "readyToPlay" });
  await act(async () => jest.advanceTimersByTimeAsync(20_000));
  expect(mockPlayer.replaceAsync).toHaveBeenCalledTimes(1);
  await tell("statusChange", { status: "loading" });
  await act(async () => jest.advanceTimersByTimeAsync(7_000));
  expect(mockPlayer.replaceAsync).toHaveBeenCalledTimes(2);
});

test("a stream whose server makes no lower qualities has no gear", async () => {
  await watch(false);
  await loaded(size(1280, 720));
  expect(screen.queryByTestId("live-settings")).toBeNull();
});

test("on Android a choice begins at the live edge, in a new session: the limit alone leaves it further behind", async () => {
  jest.replaceProperty(Platform, "OS", "android");
  await watch();
  await loaded(size(1280, 720), size(426, 240));
  await tell("statusChange", { status: "readyToPlay" });
  const pick = async (quality: string) => {
    await fireEvent.press(screen.getByTestId("live-settings"));
    await fireEvent.press(screen.getByTestId("sheet-quality"));
    await fireEvent.press(screen.getByTestId(quality));
  };
  await pick("sheet-240p");
  expect(mockPlayer.maxResolution).toEqual(size(426, 240));
  expect(mockPlayer.replaceAsync).toHaveBeenCalledTimes(2);

  // What is chosen already changes nothing.
  await pick("sheet-240p");
  expect(mockPlayer.replaceAsync).toHaveBeenCalledTimes(2);
  await pick("sheet-auto");
  expect(mockPlayer.replaceAsync).toHaveBeenCalledTimes(3);
});

test("every session of a player names the player, so that opening again is not a second viewer", async () => {
  const opened = () =>
    mockPlayer.replaceAsync.mock.calls.map(([{ uri }]) => new URL(uri).searchParams.get("player"));
  await watch();
  await tell("statusChange", { status: "error" });
  await act(async () => jest.advanceTimersByTimeAsync(2_000));
  const [first, second] = opened();
  expect(first).toMatch(/^[\w-]{32,64}$/);
  expect(second).toBe(first);

  await screen.unmount();
  mockPlayer.replaceAsync.mockClear();
  await watch();
  expect(opened()).not.toContain(first);
});

test("a picture that fell behind is brought back by whoever watches, not by itself", async () => {
  const second = () => act(async () => jest.advanceTimersByTimeAsync(1_000));
  await watch();
  expect(screen.getByTestId("live-edge")).toBeDisabled();
  await tell("statusChange", { status: "readyToPlay" });
  mockPlayer.currentOffsetFromLive = 1.5;
  await second();
  expect(screen.getByTestId("live-edge")).toBeDisabled();

  mockPlayer.currentOffsetFromLive = 9;
  await act(async () => jest.advanceTimersByTimeAsync(20_000));
  expect(mockPlayer.replaceAsync).toHaveBeenCalledTimes(1);
  await fireEvent.press(screen.getByRole("button", { name: /ライブに戻る|Jump to live/ }));
  expect(mockPlayer.replaceAsync).toHaveBeenCalledTimes(2);
  // What the player says of the session before it is not said of the new one.
  await second();
  expect(screen.getByTestId("live-edge")).toBeDisabled();
});

const lastUri = () => mockPlayer.replaceAsync.mock.calls.at(-1)?.[0]?.uri ?? "";
const recorded = { dvrUrl: "https://a.test/dvr.m3u8?token=1", dvrWindowSeconds: 3600 };

test("going back plays the recording from there, and its end is live again", async () => {
  await watch(false, recorded);
  await tell("statusChange", { status: "readyToPlay" });
  await fireEvent.press(screen.getByTestId("live-back10"));
  const asked = new URL(lastUri());
  expect(asked.pathname).toBe("/dvr.m3u8");
  expect(Date.now() - Date.parse(asked.searchParams.get("start") ?? "")).toBe(10_000);
  expect(screen.getByTestId("live-edge")).toBeEnabled();
  await tell("playToEnd", undefined);
  expect(new URL(lastUri()).pathname).toBe("/index.m3u8");
});

test("the controls for going back have their room before there is anything to go back to", async () => {
  await watch(false, recorded, false, 5_000);
  expect(screen.getByTestId("live-back10")).toBeDisabled();
  expect(screen.getByTestId("live-rewind")).toBeOnTheScreen();
  await act(async () => jest.advanceTimersByTimeAsync(6_000));
  expect(screen.getByTestId("live-back10")).toBeEnabled();
});

test("a recording that cannot be played leads back to the live picture", async () => {
  await watch(false, recorded);
  await fireEvent.press(screen.getByTestId("live-back10"));
  await tell("statusChange", { status: "error" });
  expect(new URL(lastUri()).pathname).toBe("/index.m3u8");
});

test("a live picture that was paused goes on at the live edge", async () => {
  await watch(false);
  await fireEvent.press(screen.getByTestId("live-pause"));
  expect(mockPlayer.pause).toHaveBeenCalled();
  await fireEvent.press(screen.getByTestId("live-pause"));
  expect(mockPlayer.replaceAsync).toHaveBeenCalledTimes(2);
});

describe("next to no delay", () => {
  const whep = { whepUrl: "https://a.test/whep?token=1" };
  let volume = 0;
  const sound = {
    _setVolume: (to: number) => {
      volume = to;
    },
  };
  /** A session that connects when `connected` settles. Its first picture is `mockArrived`. */
  const session = (connected = Promise.resolve(), mute = false) => {
    const close = jest.fn();
    jest.mocked(watchOverWhep).mockImplementation(async (_url, _token, { onMute, onTrack }) => {
      if (mute) onMute?.();
      onTrack({ toURL: () => "stream", getAudioTracks: () => [sound] } as never);
      await connected;
      return {
        connection: { addEventListener: jest.fn(), getStats: async () => new Map() },
        close,
      } as never;
    });
    return close;
  };
  const pass = (ms: number) => act(async () => jest.advanceTimersByTimeAsync(ms));
  const stageSpins = () => screen.queryByTestId("live-waiting") !== null;

  test("plays over WebRTC where the streamer asked for it, and over HLS where it finds no way", async () => {
    const close = session();
    await watch(false, whep, true);
    expect(await screen.findByTestId("live-pause")).toBeOnTheScreen();
    expect(watchOverWhep).toHaveBeenCalledTimes(1);
    expect(mockPlayer.replaceAsync).toHaveBeenCalledWith(null);
    await screen.unmount();
    expect(close).toHaveBeenCalled();

    jest.mocked(watchOverWhep).mockRejectedValue(new Error("no way"));
    await watch(false, whep, true);
    await waitFor(() => expect(new URL(lastUri()).pathname).toBe("/index.m3u8"));
  });

  test("the picture comes over HLS while WebRTC has none, and changes to it with nothing over it", async () => {
    let connect = () => {};
    session(
      new Promise((resolve) => {
        connect = resolve;
      }),
    );
    mockPlayer.replaceAsync.mockClear();
    await watch(false, whep, true);
    await pass(CONNECTS_WITHIN_MS - 100);
    expect(lastUri()).toBe("");
    expect(stageSpins()).toBe(true);
    await pass(200);
    expect(new URL(lastUri()).pathname).toBe("/index.m3u8");
    await tell("statusChange", { status: "readyToPlay" });
    expect(stageSpins()).toBe(false);
    // Its sound is that of HLS until its picture is there.
    expect(volume).toBe(0);

    connect();
    await pass(100);
    expect(volume).toBe(0);
    await act(async () => void mockArrived?.());
    expect(stageSpins()).toBe(false);
    await pass(400);
    expect(stageSpins()).toBe(false);
    // Not both at once: the device's player says first that it has ended.
    expect(volume).toBe(0);
    await tell("statusChange", { status: "idle" });
    expect(volume).toBe(1);
    expect(mockPlayer.replaceAsync).toHaveBeenLastCalledWith(null);
    expect(screen.getByTestId("live-latency")).toHaveTextContent(
      /^(遅延ほぼなし|Almost no delay)$/,
    );
  });

  test("a connection that is up is waited for, and HLS starts when it brings no picture", async () => {
    session();
    mockPlayer.replaceAsync.mockClear();
    await watch(false, whep, true);
    await pass(PICTURE_WITHIN_MS - 200);
    expect(lastUri()).toBe("");
    await pass(400);
    expect(new URL(lastUri()).pathname).toBe("/index.m3u8");
  });

  test("is heard with its first picture where HLS never played", async () => {
    session();
    await watch(false, whep, true);
    await pass(100);
    expect(volume).toBe(0);
    await act(async () => void mockArrived?.());
    expect(volume).toBe(1);
  });

  test("a sound WebRTC does not carry keeps the stream on HLS", async () => {
    const close = session(undefined, true);
    mockPlayer.replaceAsync.mockClear();
    await watch(false, whep, true);
    await pass(100);
    // The playlist is what tells such a stream from one without any sound.
    expect(new URL(lastUri()).pathname).toBe("/index.m3u8");
    mockArrived = undefined;
    await loaded(size(1280, 720));
    await tell("statusChange", { status: "readyToPlay" });
    await pass(PICTURE_WITHIN_MS);
    expect(mockArrived).toBeUndefined();
    expect(close).toHaveBeenCalled();
    expect(mockPlayer.replaceAsync).toHaveBeenCalledTimes(2);
  });

  test("a stream without any sound plays over WebRTC", async () => {
    session(undefined, true);
    await watch(false, whep, true);
    await pass(100);
    await tell("sourceLoad", { availableVideoTracks: [], availableAudioTracks: [] });
    await act(async () => void mockArrived?.());
    await pass(400);
    expect(screen.getByTestId("live-latency")).toHaveTextContent(
      /^(遅延ほぼなし|Almost no delay)$/,
    );
  });

  test("the picture of HLS goes on when WebRTC is given up", async () => {
    let giveUp = () => {};
    jest.mocked(watchOverWhep).mockImplementation(
      () =>
        new Promise((_resolve, reject) => {
          giveUp = () => reject(new Error("no way"));
        }),
    );
    mockPlayer.replaceAsync.mockClear();
    await watch(false, whep, true);
    await pass(CONNECTS_WITHIN_MS + 100);
    await tell("statusChange", { status: "readyToPlay" });
    const opened = mockPlayer.replaceAsync.mock.calls.length;
    giveUp();
    await pass(1_000);
    expect(stageSpins()).toBe(false);
    expect(mockPlayer.replaceAsync).toHaveBeenCalledTimes(opened);
  });

  test("never ends a call for it", async () => {
    session();
    jest.mocked(watchOverWhep).mockClear();
    const letGo = jest.fn();
    const call = { name: "call", letGo };
    await takeVoice(call);
    await watch(false, whep, true);
    await waitFor(() => expect(new URL(lastUri()).pathname).toBe("/index.m3u8"));
    expect(watchOverWhep).not.toHaveBeenCalled();
    expect(letGo).not.toHaveBeenCalled();
    giveBackVoice(call);
  });
});
