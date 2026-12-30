import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { chat, create, media } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { MessageBubble } from "../message-bubble";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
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
  expect(screen.queryByTestId("photo-viewer")).toBeNull();
  await fireEvent.press(tile);
  expect(screen.getByTestId("photo-viewer")).toBeTruthy();
  // Pulled down a little and let go: it stays. Pulled further: the viewer closes.
  const pull = (translateY: number) =>
    act(async () =>
      screen.getByTestId("gallery").props.onVerticalPull({ released: true, translateY }),
    );
  await pull(20);
  expect(screen.getByTestId("photo-viewer")).toBeTruthy();
  await pull(200);
  expect(screen.queryByTestId("photo-viewer")).toBeNull();
});

test("full screen, a photo says who sent it and with which words, and its place where there are several", async () => {
  await show("夏の空");
  await fireEvent.press(screen.getByTestId("message-photo"));
  expect(screen.getByTestId("photo-viewer-caption")).toHaveTextContent("はる · 夏の空");
  expect(screen.queryByTestId("photo-viewer-position")).toBeNull();
  await screen.unmount();

  await show("", [photo, { ...photo, assetId: "a2" }]);
  await fireEvent.press(screen.getAllByTestId("message-photo")[1]!);
  expect(screen.getByTestId("photo-viewer-caption")).toHaveTextContent("はる");
  expect(screen.getByTestId("photo-viewer-position")).toHaveTextContent("2 / 2");
});

test.each([
  ["message-photo", photo],
  [
    "message-video",
    create(media.AttachmentSchema, {
      assetId: "v1",
      kind: media.AssetKind.VIDEO,
      video: { mp4Url: "/media/v1.mp4", width: 640, height: 360 },
    }),
  ],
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
