import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, emoji } from "@tokuly/api";
import { EMPTY_CATALOG } from "@tokuly/core/emoji";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { syncCatalog, useCatalogStore } from "#/features/emoji/catalog";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { Composer } from "../composer";
import { send } from "../outbox";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/lib/realtime", () => ({ realtime: () => ({ sendTyping: jest.fn() }) }));
jest.mock("../outbox", () => ({ send: jest.fn() }));
jest.mock("../data", () => ({
  editMessage: jest.fn(),
  useCapabilities: () => ({ maxTextLength: 12, maxAttachments: 4 }),
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual<object>("#/features/session/account"),
  currentAccount: () => ({ sessionId: "main", userId: "u1", api: {} }),
  isActive: () => true,
}));
// The editor's turn: a 300 × 200 picture comes back 200 × 300.
jest.mock("expo-image-manipulator", () => {
  const image = {
    width: 200,
    height: 300,
    saveAsync: async () => ({ uri: "file:///edited.jpg", width: 200, height: 300 }),
  };
  const context = {
    rotate: () => context,
    crop: () => context,
    renderAsync: async () => image,
  };
  return {
    ImageManipulator: { manipulate: () => context },
    SaveFormat: { JPEG: "jpeg", PNG: "png" },
  };
});
jest.mock("expo-image-picker", () => ({
  UIImagePickerPreferredAssetRepresentationMode: { Compatible: "compatible" },
  requestCameraPermissionsAsync: jest.fn(async () => ({ granted: true })),
  getMediaLibraryPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestMediaLibraryPermissionsAsync: jest.fn(async () => ({ granted: true })),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

jest.mock("expo-document-picker", () => ({ getDocumentAsync: jest.fn() }));
jest.mock("@maplibre/maplibre-react-native", () => {
  const { View } = require("react-native");
  const Stub = ({ children, testID }: { children?: ReactNode; testID?: string }) =>
    require("react").createElement(View, { testID }, children);
  return { Map: Stub, Camera: require("react").forwardRef(() => null) };
});
jest.mock("#/lib/map-style", () => ({ useMapStyle: () => "style" }));
// The phone has not said where it is: the pin starts at the default spot.
jest.mock("#/features/places/data", () => ({ devicePosition: async () => null }));

const picked = (name: string, mimeType: string) =>
  ({ canceled: false, assets: [{ uri: `file:///${name}`, name, mimeType, size: 2048 }] }) as never;

async function openComposer() {
  const service = {
    getCatalog: async () => ({
      version: 1n,
      emojis: [
        create(emoji.CustomEmojiSchema, { id: "e1", name: "neko", image: { url: "/n.webp" } }),
      ],
      categories: [],
    }),
    getDeck: async () => ({ items: [], isDefault: true }),
    listRecentEmoji: async () => ({ items: [] }),
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  useCatalogStore.setState({ catalog: EMPTY_CATALOG });
  await syncCatalog();
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <Composer
          conversationId="c1"
          myId="u1"
          replyTo={null}
          editing={null}
          onDone={() => {}}
          textOnly={false}
          group={false}
        />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("Composer", () => {
  it("writes a custom emoji in as its code", async () => {
    await openComposer();
    await fireEvent.changeText(screen.getByTestId("composer-input"), "やあ");
    await fireEvent(screen.getByTestId("composer-input"), "selectionChange", {
      nativeEvent: { selection: { start: 2, end: 2 } },
    });
    await fireEvent.press(screen.getByTestId("composer-emoji"));
    await fireEvent.press(await screen.findByTestId("emoji-neko"));
    expect(screen.getByTestId("composer-input").props.value).toBe("やあ :neko: ");
  });

  it("adds no emoji past the longest message the conversation takes", async () => {
    await openComposer();
    await fireEvent.changeText(screen.getByTestId("composer-input"), "1234567");
    await fireEvent(screen.getByTestId("composer-input"), "selectionChange", {
      nativeEvent: { selection: { start: 7, end: 7 } },
    });
    await fireEvent.press(screen.getByTestId("composer-emoji"));
    await fireEvent.press(await screen.findByTestId("emoji-neko"));
    expect(screen.getByTestId("composer-input").props.value).toBe("1234567");
  });

  // An iCloud photo may not download: the tap says so instead of nothing.
  it("says the library could not open the photo", async () => {
    jest.mocked(ImagePicker.launchImageLibraryAsync).mockRejectedValueOnce(new Error("no photo"));
    await openComposer();
    await fireEvent.press(screen.getByTestId("composer-photo"));
    await fireEvent.press(screen.getByTestId("sheet-library"));
    expect(said).toHaveBeenCalledWith("ファイルを読み込めなかったよ。もう一度えらんでね");
  });

  it("sends a photo taken with the camera, as it is", async () => {
    await openComposer();
    await fireEvent.press(screen.getByTestId("composer-photo"));
    // The limits are said before anything is chosen.
    expect(screen.getByText("写真・動画 · 4件まで")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("sheet-camera"));
    await fireEvent.press(await screen.findByTestId("camera-shutter"));
    await fireEvent.press(await screen.findByTestId("media-editor-skip"));
    await fireEvent.press(screen.getByTestId("composer-send"));
    expect(send).toHaveBeenCalledWith(
      expect.anything(),
      "c1",
      expect.objectContaining({
        files: [expect.objectContaining({ uri: "file:///tmp/camera-photo.jpg" })],
      }),
    );
  });

  it("sends a photo from the library turned in the editor", async () => {
    jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValueOnce({
      canceled: false,
      assets: [
        {
          uri: "file:///library.jpg",
          type: "image",
          mimeType: "image/jpeg",
          fileName: "library.jpg",
          width: 300,
          height: 200,
        },
      ],
    } as never);
    await openComposer();
    await fireEvent.press(screen.getByTestId("composer-photo"));
    await fireEvent.press(screen.getByTestId("sheet-library"));
    await fireEvent.press(await screen.findByTestId("media-editor-rotate"));
    await waitFor(() =>
      expect(screen.getByTestId("media-editor-preview").props.source).toEqual([
        { uri: "file:///edited.jpg" },
      ]),
    );
    await fireEvent.press(screen.getByTestId("media-editor-done"));
    await fireEvent.press(screen.getByTestId("composer-send"));
    expect(send).toHaveBeenCalledWith(
      expect.anything(),
      "c1",
      expect.objectContaining({
        files: [expect.objectContaining({ uri: "file:///edited.jpg", width: 200, height: 300 })],
      }),
    );
  });

  it("sends a file from the system's chooser as a file", async () => {
    jest
      .mocked(DocumentPicker.getDocumentAsync)
      .mockResolvedValueOnce(picked("しおり.pdf", "application/pdf"));
    await openComposer();
    await fireEvent.press(screen.getByTestId("composer-photo"));
    await fireEvent.press(screen.getByTestId("sheet-file"));
    expect(await screen.findByText("しおり.pdf")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("composer-send"));
    expect(send).toHaveBeenCalledWith(
      expect.anything(),
      "c1",
      expect.objectContaining({
        files: [expect.objectContaining({ kind: "file", uri: "file:///しおり.pdf", size: 2048 })],
      }),
    );
  });

  // A file keeps its bytes, the place a photo was taken included: a photo goes as a picture.
  it("sends a picture chosen as a file as a picture, and refuses one the server cannot read", async () => {
    jest
      .mocked(DocumentPicker.getDocumentAsync)
      .mockResolvedValueOnce(picked("a.png", "image/png"))
      .mockResolvedValueOnce(picked("b.heic", "image/heic"));
    await openComposer();
    await fireEvent.press(screen.getByTestId("composer-photo"));
    await fireEvent.press(screen.getByTestId("sheet-file"));
    await waitFor(() => expect(screen.getByTestId("composer-files")).toBeOnTheScreen());
    await fireEvent.press(screen.getByTestId("composer-photo"));
    await fireEvent.press(screen.getByTestId("sheet-file"));
    await waitFor(() => expect(said).toHaveBeenCalledWith("写真はライブラリからえらんでね"));
    await fireEvent.press(screen.getByTestId("composer-send"));
    expect(send).toHaveBeenCalledWith(
      expect.anything(),
      "c1",
      expect.objectContaining({ files: [expect.objectContaining({ kind: "image" })] }),
    );
  });

  it("sends the place under the pin, with the name given", async () => {
    await openComposer();
    await fireEvent.press(screen.getByTestId("composer-photo"));
    await fireEvent.press(screen.getByTestId("sheet-place"));
    await fireEvent.changeText(await screen.findByTestId("chat-place-name"), " 駅前のカフェ ");
    await fireEvent.press(screen.getByTestId("chat-place-send"));
    expect(send).toHaveBeenCalledWith(
      expect.anything(),
      "c1",
      expect.objectContaining({
        text: "",
        location: { lat: 35.6595, lng: 139.7005, name: "駅前のカフェ", address: "" },
      }),
    );
  });
});
