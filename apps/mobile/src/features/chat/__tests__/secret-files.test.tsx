import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, within } from "@testing-library/react-native";
import { chat, create, media } from "@tokuly/api";
import type { MediaItem } from "@tokuly/secret-talk/client";
import type { FileState } from "@tokuly/secret-talk/state";
import * as Sharing from "expo-sharing";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { MessageBubble } from "../message-bubble";
import { secretTalks, useSecret } from "../secret/talk";

/** Files of a secret talk's message, which this phone opens itself, in every state they have. */

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("expo-file-system", () => require("#/testing/files").fileSystem);
jest.mock("expo-sharing", () => ({ shareAsync: jest.fn(async () => {}) }));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual("#/features/session/account"),
  currentAccount: () => ({ userId: "me" }),
}));
const mockSource = jest.fn();
jest.mock("expo-video", () => ({
  VideoView: ({ testID }: { testID?: string }) => {
    const { View } = require("react-native");
    return <View testID={testID} />;
  },
  useVideoPlayer: (source: string) => {
    mockSource(source);
    return {
      playing: false,
      duration: 3,
      currentTime: 0,
      addListener: () => ({ remove: () => {} }),
      play: () => {},
      pause: () => {},
    };
  },
}));

const showFile = jest.spyOn(secretTalks, "showFile").mockResolvedValue(undefined);
const hideFile = jest.spyOn(secretTalks, "hideFile").mockReturnValue(undefined);
const retryFile = jest.spyOn(secretTalks, "retryFile").mockResolvedValue(undefined);

const part = (url: string, contentType: string, filename = "") =>
  ({ url, contentType, filename, size: 2048 }) as MediaItem["file"];
const PHOTO: MediaItem = {
  kind: "image",
  file: part("photo", "image/jpeg"),
  preview: part("small", "image/jpeg"),
  width: 300,
  height: 400,
};
const VIDEO: MediaItem = {
  kind: "video",
  file: part("film", "video/mp4"),
  preview: part("small", "image/jpeg"),
  width: 300,
  height: 400,
  duration: 3,
};
const VOICE: MediaItem = { kind: "audio", file: part("voice", "audio/mp4"), duration: 3 };
const PLAN: MediaItem = { kind: "file", file: part("plan", "text/plain", "plan.txt") };

const KIND = {
  image: media.AssetKind.IMAGE,
  video: media.AssetKind.VIDEO,
  audio: media.AssetKind.AUDIO,
  file: media.AssetKind.FILE,
};

/** How far the file `assetId` is on this phone. */
const now = (assetId: string, file: FileState) =>
  act(async () =>
    useSecret.setState((state) => ({ files: { ...state.files, [`m1/${assetId}`]: file } })),
  );

const ref = (assetId: string) => ({ conversationId: "c1", messageId: "m1", assetId });

async function show(item: MediaItem) {
  useSecret.setState({
    files: {},
    plain: {
      c1: {
        m1: {
          kind: "message",
          seq: 1,
          sender: "haru",
          payload: { t: "media", text: "", items: [item] },
        },
      },
    },
  });
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 48 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <MessageBubble
          message={create(chat.MessageSchema, {
            id: "m1",
            conversationId: "c1",
            kind: chat.MessageKind.MEDIA,
            sender: person({ id: "haru", handle: "haru", displayName: "はる" }),
            encrypted: {},
            attachments: [
              {
                assetId: item.file.url,
                kind: KIND[item.kind],
                status: media.AssetStatus.READY,
                contentType: item.file.contentType,
                fileName: item.file.filename,
                sizeBytes: BigInt(item.file.size),
                image: item.kind === "image" ? { width: 300, height: 400 } : undefined,
                video:
                  item.kind === "audio" || item.kind === "video"
                    ? { durationSeconds: 3, width: 300, height: 400 }
                    : undefined,
              },
            ],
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

beforeEach(() => jest.clearAllMocks());

test("a photo has its room from the start and keeps it, shown or not", async () => {
  const view = await show(PHOTO);
  const room = { width: 220, height: 220 / 0.75 };
  const tile = () => screen.getByTestId("message-photo");
  // The bubble shows the preview; the photo itself is not asked for.
  expect(showFile.mock.calls).toEqual([[ref("small"), "me"]]);
  expect(tile()).toHaveStyle(room);
  await now("small", { state: "shown", address: "file:///cache/small.jpg" });
  expect(tile()).toHaveStyle(room);

  await now("small", { state: "failed" });
  expect(tile()).toHaveStyle(room);
  await fireEvent.press(tile());
  expect(retryFile).toHaveBeenCalledWith(ref("small"), "me");

  for (const [state, words] of [
    ["gone", "表示できないよ"],
    ["damaged", "ファイルがこわれているよ"],
  ] as const) {
    await now("small", { state });
    expect(tile()).toHaveStyle(room);
    expect(screen.getByText(words)).toBeOnTheScreen();
  }
  await fireEvent.press(tile());
  expect(retryFile).toHaveBeenCalledTimes(1);
  await view.unmount();
  expect(hideFile).toHaveBeenCalledWith(ref("small"));
});

test("a video says who sent it, and plays where it waited for this phone to open it", async () => {
  await show(VIDEO);
  await fireEvent.press(screen.getByTestId("message-video"));
  const film = within(screen.getByTestId("film"));
  expect(film.getByTestId("media-waiting")).toBeTruthy();
  expect(film.queryByTestId("film-player")).toBeNull();
  expect(showFile).toHaveBeenCalledWith(ref("film"), "me");
  await now("film", { state: "shown", address: "file:///cache/film.mp4" });
  expect(film.queryByTestId("media-waiting")).toBeNull();
  expect(film.getByTestId("film-player")).toBeTruthy();
  // Under it, clear of the player's controls and of the navigation bar.
  expect(film.getByText("はる")).toBeTruthy();
});

test("a video that could not be fetched says so in the viewer, and its button stays while it is tried again", async () => {
  await show(VIDEO);
  await fireEvent.press(screen.getByTestId("message-video"));
  const film = within(screen.getByTestId("film"));
  await now("film", { state: "failed" });
  expect(film.getByText("動画を読み込めなかったよ")).toBeTruthy();
  await fireEvent.press(film.getByTestId("viewer-retry"));
  expect(retryFile).toHaveBeenCalledWith(ref("film"), "me");
  await now("film", { state: "failed", trying: true });
  expect(film.getByText("動画を読み込めなかったよ")).toBeTruthy();
  expect(film.getByTestId("viewer-retry")).toBeBusy();
  await now("film", { state: "failed" });
  expect(film.getByTestId("viewer-retry")).not.toBeBusy();
  // Unsent meanwhile: that is said, and another try would find nothing.
  await now("film", { state: "gone" });
  expect(film.getByText("表示できないよ")).toBeTruthy();
  expect(film.queryByTestId("viewer-retry")).toBeNull();
});

test("a voice message is opened by the tap that plays it", async () => {
  await show(VOICE);
  expect(showFile).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByTestId("voice-toggle"));
  expect(showFile).toHaveBeenCalledWith(ref("voice"), "me");
  expect(mockSource).not.toHaveBeenCalled();
  await now("voice", { state: "shown", address: "file:///cache/voice.m4a" });
  expect(mockSource).toHaveBeenCalledWith("file:///cache/voice.m4a");
});

test("a file is handed to the system once it is here, again at each tap", async () => {
  await show(PLAN);
  expect(screen.getByText("plan.txt")).toBeOnTheScreen();
  expect(showFile).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByTestId("message-file"));
  expect(showFile).toHaveBeenCalledWith(ref("plan"), "me");
  expect(Sharing.shareAsync).not.toHaveBeenCalled();
  await now("plan", { state: "shown", address: "file:///cache/plan.txt" });
  expect(Sharing.shareAsync).toHaveBeenCalledWith("file:///cache/plan.txt", {
    mimeType: "text/plain",
  });
  await fireEvent.press(screen.getByTestId("message-file"));
  expect(Sharing.shareAsync).toHaveBeenCalledTimes(2);
});
