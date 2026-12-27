import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, live } from "@tokuly/api";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { LivePlayer } from "../player";

const mockListeners = new Map<string, (event: unknown) => void>();
const mockPlayer = {
  addListener: (name: string, listener: (event: unknown) => void) => {
    mockListeners.set(name, listener);
    return { remove: () => {} };
  },
  replaceAsync: jest.fn(async (_source: { uri: string }) => {}),
  play: jest.fn(),
  currentOffsetFromLive: null as number | null,
  maxResolution: null,
};
jest.mock("expo-crypto", () => ({ randomUUID: () => require("node:crypto").randomUUID() }));
jest.mock("expo-video", () => ({ VideoView: () => null, useVideoPlayer: () => mockPlayer }));

const size = (width: number, height: number) => ({ width, height });
const tell = (name: string, event: unknown) => act(async () => mockListeners.get(name)?.(event));
const loaded = (...sizes: { width: number; height: number }[]) =>
  tell("sourceLoad", { availableVideoTracks: sizes.map((one) => ({ size: one })) });
const playlist = (...sizes: string[]) =>
  jest
    .spyOn(globalThis, "fetch")
    .mockImplementation(
      async () =>
        new Response(
          `#EXTM3U\n${sizes.map((one) => `#EXT-X-STREAM-INF:BANDWIDTH=1,RESOLUTION=${one}\n${one}.m3u8\n`).join("")}`,
        ),
    );

const watch = (hasLowerQualities = true) =>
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
        })}
        lowLatency={false}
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
