import { onlineManager, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { create, media } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { testQueryClient } from "#/testing/query";
import { MediaViewer } from "../viewer";

/** A photo and a film that the server does not give, in the viewer that fills the screen. */

const mockGetAsset = jest.fn();
jest.mock("#/lib/api", () => ({
  api: () => ({ service: () => ({ getAsset: (...asked: unknown[]) => mockGetAsset(...asked) }) }),
  apiWith: jest.fn(),
  authClient: jest.fn(),
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const mockListeners = new Set<(payload: { status: string }) => void>();
const mockPlayer = {
  status: "loading",
  playing: false,
  duration: 20,
  currentTime: 0,
  play: jest.fn(),
  pause: jest.fn(),
  replaceAsync: jest.fn(async () => {}),
  addListener: (name: string, listener: (payload: { status: string }) => void) => {
    if (name === "statusChange") mockListeners.add(listener);
    return { remove: () => mockListeners.delete(listener) };
  },
};
jest.mock("expo-video", () => ({
  VideoView: (props: object) => {
    const { View } = require("react-native");
    return <View {...props} />;
  },
  useVideoPlayer: () => mockPlayer,
}));

const photo = create(media.AttachmentSchema, {
  assetId: "a1",
  kind: media.AssetKind.IMAGE,
  url: "/media/img/a1/400.webp",
  image: { assetId: "a1", url: "/media/img/a1/400.webp", width: 300, height: 400 },
});
const film = create(media.AttachmentSchema, {
  assetId: "v1",
  kind: media.AssetKind.VIDEO,
  video: { mp4Url: "/media/v1.mp4", width: 640, height: 360 },
});

const show = (attachment: media.Attachment, mine = false) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <MediaViewer
          attachments={[attachment]}
          index={0}
          mine={mine}
          said={() => undefined}
          onClose={() => {}}
        />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

const failed = () => screen.queryByTestId("viewer-failed");
const button = () => screen.getByTestId("viewer-retry");
const picture = () => screen.getByTestId("viewer-photo");
const now = (status: string) =>
  act(async () => {
    mockPlayer.status = status;
    for (const heard of [...mockListeners]) heard({ status });
  });

beforeEach(() => {
  jest.clearAllMocks();
  mockListeners.clear();
  Object.assign(mockPlayer, { status: "loading", currentTime: 0 });
});

test("a photo that does not come says so in its place, and its button stays while it is tried again", async () => {
  await show(photo);
  expect(screen.getByTestId("viewer-waiting")).toBeTruthy();
  await fireEvent(picture(), "error", { nativeEvent: { error: "no" } });
  expect(within(failed()!).getByText("写真を読み込めなかったよ")).toBeTruthy();
  expect(screen.queryByTestId("viewer-waiting")).toBeNull();
  expect(button()).not.toBeBusy();

  await fireEvent.press(button());
  expect(button()).toBeBusy();
  expect(screen.queryByTestId("viewer-waiting")).toBeNull();
  await fireEvent(picture(), "error", { nativeEvent: { error: "no" } });
  expect(button()).not.toBeBusy();

  // The network is back: it is asked for without a press.
  await act(async () => onlineManager.setOnline(false));
  await act(async () => onlineManager.setOnline(true));
  expect(button()).toBeBusy();
  await fireEvent(picture(), "load", { nativeEvent: { source: { width: 300, height: 400 } } });
  expect(failed()).toBeNull();
});

test("a photo of the viewer's own that is withheld is being checked, it has not failed", async () => {
  const answer = Promise.withResolvers<unknown>();
  mockGetAsset.mockReturnValue(answer.promise);
  await show(photo, true);
  await fireEvent(picture(), "error", { nativeEvent: { error: "no" } });
  // Which of the two is not known yet.
  expect(failed()).toBeNull();
  expect(screen.getByTestId("viewer-waiting")).toBeTruthy();
  await act(async () =>
    answer.resolve({
      asset: { id: "a1", status: media.AssetStatus.READY, check: media.AssetCheck.WITHHELD },
    }),
  );
  await waitFor(() => expect(screen.queryByTestId("viewer-waiting") === null).toBe(true));
  expect(screen.queryByTestId("viewer-photo")).toBeNull();
  expect(failed()).toBeNull();
});

test("a film that does not come says so in its place, and another try goes on from where it broke off", async () => {
  await show(film);
  expect(screen.getByTestId("viewer-waiting")).toBeTruthy();
  await now("readyToPlay");
  expect(screen.queryByTestId("viewer-waiting")).toBeNull();
  mockPlayer.currentTime = 7;
  await now("error");
  expect(within(failed()!).getByText("動画を読み込めなかったよ")).toBeTruthy();
  // The player's own controls would lie over the button.
  expect(screen.getByTestId("film-player").props.nativeControls).toBe(false);

  mockPlayer.play.mockClear();
  mockPlayer.currentTime = 0;
  await fireEvent.press(button());
  expect(mockPlayer.replaceAsync).toHaveBeenCalledTimes(1);
  expect(mockPlayer.play).toHaveBeenCalledTimes(1);
  await now("loading");
  expect(button()).toBeBusy();
  expect(screen.queryByTestId("viewer-waiting")).toBeNull();
  await now("error");
  expect(button()).not.toBeBusy();

  await fireEvent.press(button());
  await now("readyToPlay");
  expect(failed()).toBeNull();
  expect(mockPlayer.currentTime).toBe(7);
  expect(screen.getByTestId("film-player").props.nativeControls).toBe(true);
});
