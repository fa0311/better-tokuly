import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { chat, create, media } from "@tokuly/api";
import type { ReactNode } from "react";
import { Linking } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { MessageBubble } from "../message-bubble";

const mockPlayer = {
  playing: false,
  duration: 12,
  currentTime: 0,
  timeUpdateEventInterval: 0,
  addListener: () => ({ remove: () => {} }),
  play: jest.fn(() => {
    mockPlayer.playing = true;
  }),
  pause: jest.fn(() => {
    mockPlayer.playing = false;
  }),
};

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("expo-video", () => {
  const { View } = require("react-native");
  return {
    VideoView: () => require("react").createElement(View, { testID: "video-view" }),
    useVideoPlayer: (_source: unknown, setup?: (created: unknown) => void) => {
      setup?.(mockPlayer);
      return mockPlayer;
    },
  };
});
jest.mock("@maplibre/maplibre-react-native", () => {
  const { View } = require("react-native");
  const Stub = ({ children, testID }: { children?: ReactNode; testID?: string }) =>
    require("react").createElement(View, { testID }, children);
  return {
    Map: Stub,
    Camera: require("react").forwardRef(() => null),
    StaticMapImageManager: { createImage: jest.fn(async () => "data:image/png;base64,AA==") },
  };
});
jest.mock("#/lib/map-style", () => ({ useMapStyle: () => "style" }));

async function show(message: Record<string, unknown>) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <MessageBubble
          message={create(chat.MessageSchema, {
            id: "m1",
            conversationId: "c1",
            kind: chat.MessageKind.MEDIA,
            sender: person({ id: "haru", handle: "haru", displayName: "はる" }),
            ...(message as object),
          })}
          myId="me"
          first
          last
          group={false}
          readers={0}
          menu={() => ({ id: "m", actions: [] })}
          onJump={() => {}}
          onReact={() => {}}
          onUnsent={() => {}}
        />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  mockPlayer.playing = false;
});

test("a video shows its length and plays full screen", async () => {
  await show({
    attachments: [
      {
        assetId: "v1",
        kind: media.AssetKind.VIDEO,
        status: media.AssetStatus.READY,
        video: { durationSeconds: 75, width: 1280, height: 720, mp4Url: "/media/v1.mp4" },
      },
    ],
  });
  expect(screen.getByText("1:15")).toBeOnTheScreen();
  await fireEvent.press(screen.getByLabelText("動画を再生"));
  expect(screen.getByTestId("video-view")).toBeOnTheScreen();
});

test("a video the server is still working on says so and does not open", async () => {
  await show({
    attachments: [
      { assetId: "v1", kind: media.AssetKind.VIDEO, status: media.AssetStatus.PROCESSING },
    ],
  });
  expect(screen.getByText("処理中…")).toBeOnTheScreen();
  expect(screen.getByTestId("message-video")).toBeDisabled();
});

test("a voice message plays and pauses from its button", async () => {
  await show({
    attachments: [
      {
        assetId: "s1",
        kind: media.AssetKind.AUDIO,
        url: "/media/s1.m4a",
        video: { durationSeconds: 12 },
      },
    ],
  });
  expect(screen.getByText("0:12")).toBeOnTheScreen();
  // No mockPlayer before the first tap.
  expect(mockPlayer.play).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByLabelText("再生"));
  expect(mockPlayer.play).toHaveBeenCalledTimes(1);
  await fireEvent.press(screen.getByTestId("voice-toggle"));
  expect(mockPlayer.pause).toHaveBeenCalled();
});

test("a file shows its name and size and opens outside the app", async () => {
  const open = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
  await show({
    attachments: [
      {
        assetId: "f1",
        kind: media.AssetKind.FILE,
        url: "https://files.example/f1",
        fileName: "しおり.pdf",
        sizeBytes: 2048n,
      },
    ],
  });
  expect(screen.getByText("しおり.pdf")).toBeOnTheScreen();
  expect(screen.getByText("2.05 kB")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("message-file"));
  expect(open).toHaveBeenCalledWith("https://files.example/f1");
});

test("a place shows its name and opens on the map, with a way to a maps app", async () => {
  const open = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
  await show({
    kind: chat.MessageKind.LOCATION,
    location: { position: { lat: 35.1, lng: 139.2 }, name: "駅前のカフェ" },
  });
  expect(screen.getByText("駅前のカフェ")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("message-place"));
  expect(await screen.findByTestId("chat-place-map")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("chat-place-directions"));
  expect(open).toHaveBeenCalledWith(expect.stringContaining("35.1,139.2"));
});

test("a press on a voice message's waveform moves there, before it plays and while it does", async () => {
  mockPlayer.playing = false;
  mockPlayer.currentTime = 0;
  await show({
    attachments: [
      {
        assetId: "s1",
        kind: media.AssetKind.AUDIO,
        url: "/media/s1.m4a",
        video: { durationSeconds: 12 },
      },
    ],
  });
  const wave = screen.getByTestId("voice-seek");
  await fireEvent(wave, "layout", { nativeEvent: { layout: { width: 200 } } });
  await fireEvent.press(wave, { nativeEvent: { locationX: 100 } });
  expect(screen.getByText("0:06")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("voice-toggle"));
  expect(mockPlayer.currentTime).toBe(6);
  await fireEvent.press(wave, { nativeEvent: { locationX: 150 } });
  expect(mockPlayer.currentTime).toBe(9);
  await fireEvent(wave, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
  expect(mockPlayer.currentTime).toBe(11);
});
