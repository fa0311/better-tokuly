import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create, emoji } from "@tokuly/api";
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
import { clearDrafts, loadDraft } from "../drafts";
import { send } from "../outbox";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/lib/realtime", () => ({ realtime: () => ({ sendTyping: jest.fn() }) }));
jest.mock("../outbox", () => ({ send: jest.fn() }));
jest.mock("../data", () => ({
  editMessage: jest.fn(async () => {}),
  useCapabilities: () => ({ maxTextLength: 12, maxAttachments: 4 }),
  // A group of three: the viewer, Mio and Riku.
  conversationClient: () => ({
    listMembers: async () => ({
      members: [
        { user: { id: "u1", handle: "me", displayName: "わたし" } },
        { user: { id: "u2", handle: "mio", displayName: "みお" } },
        { user: { id: "u3", handle: "riku", displayName: "りく" } },
      ],
    }),
  }),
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

async function openComposer(props: Partial<Parameters<typeof Composer>[0]> = {}) {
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
  const queryClient = testQueryClient();
  const tree = (with_: Partial<Parameters<typeof Composer>[0]>) => (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <Composer
          conversationId="c1"
          myId="u1"
          replyTo={null}
          editing={null}
          onDone={() => {}}
          textOnly={false}
          group={false}
          {...with_}
        />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
  const view = await render(tree(props));
  return {
    ...view,
    show: (next: Partial<Parameters<typeof Composer>[0]>) => view.rerender(tree(next)),
  };
}

const field = () => screen.getByTestId("composer-input");
const caretAt = (at: number) =>
  fireEvent(field(), "selectionChange", { nativeEvent: { selection: { start: at, end: at } } });

afterEach(() => clearDrafts());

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
    await fireEvent(await screen.findByTestId("camera-shutter"), "accessibilityAction", {
      nativeEvent: { actionName: "activate" },
    });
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

  it("keeps what was typed and not sent for when the conversation opens again", async () => {
    const first = await openComposer();
    await fireEvent.changeText(field(), "あとで送る");
    await first.unmount();
    await openComposer();
    expect(field().props.value).toBe("あとで送る");
    // Another conversation has its own field.
    await screen.unmount();
    await openComposer({ conversationId: "c2" });
    expect(field().props.value).toBe("");
  });

  it("has no draft left once the message is sent", async () => {
    await openComposer();
    await fireEvent.changeText(field(), "いま送る");
    await fireEvent.press(screen.getByTestId("composer-send"));
    expect(send).toHaveBeenCalledWith(
      expect.anything(),
      "c1",
      expect.objectContaining({ text: "いま送る" }),
    );
    expect(loadDraft("c1")).toBe("");
  });

  it("gives the draft back after a message was edited", async () => {
    const view = await openComposer();
    await fireEvent.changeText(field(), "書きかけ");
    const editing = create(chat.MessageSchema, { id: "m1", text: "なおす前" });
    await view.show({ editing });
    expect(field().props.value).toBe("なおす前");
    // What is typed into an edit is not the conversation's draft.
    await fireEvent.changeText(field(), "なおした");
    expect(loadDraft("c1")).toBe("書きかけ");
    await fireEvent.press(screen.getByTestId("composer-send"));
    await view.show({ editing: null });
    expect(field().props.value).toBe("書きかけ");
  });

  it("lists a group's members for the @ being typed, and writes the one picked in", async () => {
    await openComposer({ group: true });
    await fireEvent.changeText(field(), "@");
    await caretAt(1);
    // Everyone, then the others: never the viewer.
    expect(await screen.findByTestId("mention-mio")).toBeTruthy();
    expect(screen.getByTestId("mention-all")).toBeTruthy();
    expect(screen.getByTestId("mention-riku")).toBeTruthy();
    expect(screen.queryByTestId("mention-me")).toBeNull();
    await fireEvent.changeText(field(), "@ri");
    await caretAt(3);
    expect(screen.queryByTestId("mention-mio")).toBeNull();
    await fireEvent.press(screen.getByTestId("mention-riku"));
    expect(field().props.value).toBe("@riku ");
    expect(screen.queryByTestId("mention-list")).toBeNull();
  });

  it("finds a member by the name shown, and offers nobody outside a group", async () => {
    const view = await openComposer({ group: true });
    await fireEvent.changeText(field(), "ねえ @");
    await caretAt(4);
    expect(await screen.findByTestId("mention-mio")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("mention-all"));
    expect(field().props.value).toBe("ねえ @all ");
    await view.unmount();
    clearDrafts();
    await openComposer();
    await fireEvent.changeText(field(), "@");
    await caretAt(1);
    expect(screen.queryByTestId("mention-list")).toBeNull();
  });
});
