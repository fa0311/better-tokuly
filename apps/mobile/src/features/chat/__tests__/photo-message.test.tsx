import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { chat, create, media } from "@tokuly/api";
import { fireGestureHandler, getByGestureTestId } from "react-native-gesture-handler/jest-utils";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { MessageBubble } from "../message-bubble";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
// The pull is a real gesture, fired through Gesture Handler's test tools.
jest.mock("react-native-gesture-handler", () => jest.requireActual("react-native-gesture-handler"));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const photo = create(media.AttachmentSchema, {
  assetId: "a1",
  kind: media.AssetKind.IMAGE,
  url: "/media/img/a1/400.webp",
  image: {
    assetId: "a1",
    url: "/media/img/a1/400.webp",
    width: 300,
    height: 400,
    dominantColor: "#ffb1c8",
    variants: [{ size: 400, url: "/media/img/a1/400.webp" }],
  },
});

const film = create(media.AttachmentSchema, {
  assetId: "v1",
  kind: media.AssetKind.VIDEO,
  video: { mp4Url: "/media/v1.mp4", width: 640, height: 360 },
});

const menu = jest.fn(() => ({ id: "m", actions: [] }));

async function show(text = "", attachments = [photo]) {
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
            kind: chat.MessageKind.TEXT,
            text,
            attachments,
            sender: person({ id: "haru", handle: "haru", displayName: "はる" }),
          })}
          myId="me"
          first
          last
          group={false}
          readers={0}
          menu={menu}
          onJump={() => {}}
          onReact={() => {}}
          onUnsent={() => {}}
        />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

test("a photo is drawn in a box of its own size and opens full screen", async () => {
  await show();
  const tile = screen.getByTestId("message-photo");
  // A box sized from the picture's shape (300×400 at 220 wide): the picture fills it.
  expect(tile).toHaveStyle({ width: 220, height: 220 / 0.75 });
  expect(screen.getByLabelText("写真を開く (1/1)")).toBeTruthy();
  expect(screen.queryByTestId("media-viewer")).toBeNull();
  await fireEvent.press(tile);
  expect(screen.getByTestId("media-viewer")).toBeTruthy();
  // Pulled down a little and let go: it stays. Pulled further: the viewer closes.
  const pull = (translationY: number) =>
    act(async () =>
      fireGestureHandler(getByGestureTestId("pull"), [
        { translationY: 0 },
        { translationY },
        { translationY },
      ]),
    );
  await pull(20);
  expect(screen.getByTestId("media-viewer")).toBeTruthy();
  await pull(200);
  expect(screen.queryByTestId("media-viewer")).toBeNull();
});

test("full screen, a photo or a film says who sent it and with which words, and its place where there are several", async () => {
  await show("夏の空");
  await fireEvent.press(screen.getByTestId("message-photo"));
  expect(screen.getByTestId("media-viewer-caption")).toHaveTextContent("はる · 夏の空");
  expect(screen.queryByTestId("media-viewer-position")).toBeNull();
  await screen.unmount();

  await show("波", [film]);
  await fireEvent.press(screen.getByTestId("message-video"));
  expect(screen.getByTestId("media-viewer-caption")).toHaveTextContent("はる · 波");
  expect(screen.queryByTestId("media-viewer-position")).toBeNull();
  await screen.unmount();

  await show("", [photo, { ...photo, assetId: "a2" }]);
  await fireEvent.press(screen.getAllByTestId("message-photo")[1]!);
  expect(screen.getByTestId("media-viewer-caption")).toHaveTextContent("はる");
  expect(screen.getByTestId("media-viewer-position")).toHaveTextContent("2 / 2");
});

test("a photo and a film of one message are counted together and turned one to the other", async () => {
  await show("海", [photo, film]);
  // Alone neither would have a place.
  expect(screen.getByLabelText("写真を開く (1/2)")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("message-video"));
  expect(screen.getByTestId("media-viewer-position")).toHaveTextContent("2 / 2");
  expect(screen.getByTestId("media-viewer-caption")).toHaveTextContent("はる · 海");
  expect(screen.getByTestId("film-player")).toBeTruthy();
  await fireEvent(screen.getByTestId("media-viewer-pages"), "pageSelected", {
    nativeEvent: { position: 0 },
  });
  expect(screen.getByTestId("media-viewer-position")).toHaveTextContent("1 / 2");
  expect(screen.getByTestId("media-viewer-caption")).toHaveTextContent("はる · 海");
  expect(screen.queryByTestId("film-player")).toBeNull();
});

test.each([
  ["message-photo", photo],
  ["message-video", film],
  [
    "voice-toggle",
    create(media.AttachmentSchema, { assetId: "s1", kind: media.AssetKind.AUDIO, url: "/s1.m4a" }),
  ],
  [
    "message-file",
    create(media.AttachmentSchema, { assetId: "f1", kind: media.AssetKind.FILE, url: "/f1.pdf" }),
  ],
])("a long press on %s opens the message's menu, as on its words", async (id, attachment) => {
  menu.mockClear();
  await show("", [attachment]);
  await fireEvent(screen.getByTestId(id), "longPress");
  expect(menu).toHaveBeenCalledTimes(1);
});
