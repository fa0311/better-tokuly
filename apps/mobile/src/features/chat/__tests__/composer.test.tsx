import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create, emoji, fromDate } from "@tokuly/api";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { draftKey } from "@tokuly/core/drafts";
import { EMPTY_CATALOG } from "@tokuly/core/emoji";
import { AudioModule } from "expo-audio";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { AppState, Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { syncCatalog, useCatalogStore } from "#/features/emoji/catalog";
import { clearDrafts, loadDraft } from "#/features/session/drafts";
import { useSessionStore } from "#/features/session/store";
import { useHanded } from "#/features/share/shared";
import { api } from "#/lib/api";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { Composer } from "../composer";
import { editMessage } from "../data";
import { send } from "../outbox";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/lib/realtime", () => ({ realtime: () => ({ sendTyping: jest.fn() }) }));
let mockOutgoing: { status: string }[] = [];
jest.mock("../outbox", () => ({ send: jest.fn(), useOutgoing: () => mockOutgoing }));
let mockAssist: boolean | "unknown" = false;
jest.mock("../data", () => ({
  useWho: () => jest.requireActual("@tokuly/core/chat").whoIs(),
  editMessage: jest.fn(async () => {}),
  useCapabilities: () => ({
    maxTextLength: 12,
    maxAttachments: 4,
    maxSecretFiles: 2,
    maxSecretFileBytes: 2047,
  }),
  useFeature: () => ({ has: mockAssist, reading: false }),
  // A group of three: the viewer, Mio and Riku.
  conversationClient: () => ({
    listMembers: async () => ({
      members: [
        {
          user: {
            who: { case: "account", value: { id: "u1", handle: "me", displayName: "わたし" } },
          },
        },
        {
          user: {
            who: { case: "account", value: { id: "u2", handle: "mio", displayName: "みお" } },
          },
        },
        {
          user: {
            who: { case: "account", value: { id: "u3", handle: "riku", displayName: "りく" } },
          },
        },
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

/** The mini apps of the viewer's own, as the API answers for them. */
let myMiniApps: () => Promise<dev.MiniApp[]> = async () => [];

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
    listMyMiniApps: async () => ({ miniApps: await myMiniApps() }),
    getAssistSettings: async () => ({
      settings: create(chat.AssistSettingsSchema, { bot: { handle: "tokuly_bot" } }),
    }),
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  useCatalogStore.setState({ catalog: EMPTY_CATALOG });
  await syncCatalog();
  const queryClient = testQueryClient({ defaultOptions: { queries: { retry: false } } });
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
          onCancel={() => {}}
          onSent={() => {}}
          requestLeft={-1}
          secret={false}
          group={false}
          adds={[]}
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
beforeEach(() =>
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "main", me: { user: { id: "u1" } } } as never,
  }),
);
const caretAt = (at: number) =>
  fireEvent(field(), "selectionChange", { nativeEvent: { selection: { start: at, end: at } } });

afterEach(() => {
  clearDrafts();
  mockAssist = false;
  myMiniApps = async () => [];
});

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

  it("says how far a text is over the longest message, and does not send it", async () => {
    await openComposer();
    await fireEvent.changeText(screen.getByTestId("composer-input"), "1234567");
    await fireEvent(screen.getByTestId("composer-input"), "selectionChange", {
      nativeEvent: { selection: { start: 7, end: 7 } },
    });
    await fireEvent.press(screen.getByTestId("composer-emoji"));
    await fireEvent.press(await screen.findByTestId("emoji-neko"));
    expect(field().props.value).toBe("1234567 :neko: ");
    expect(screen.getByTestId("composer-left")).toHaveTextContent("-3");
    expect(screen.getByTestId("composer-send")).toBeDisabled();
  });

  it("offers the emoji named after a colon, and writes the one tapped in", async () => {
    await openComposer();
    await fireEvent.changeText(field(), "ね :nek");
    await caretAt(6);
    await fireEvent.press(await screen.findByTestId("emoji-suggestion-neko"));
    expect(field().props.value).toBe("ね :neko: ");
    expect(screen.queryByTestId("emoji-suggestions")).toBeNull();
  });

  it("sends photos to be opened once, each on its own, and the text after them", async () => {
    const file = (name: string) => ({
      kind: "image" as const,
      uri: `file:///${name}`,
      name,
      contentType: "image/png",
    });
    useHanded
      .getState()
      .hand("chat:c1", { text: "みて", files: [file("a.png"), file("b.png")] } as never);
    const replyTo = create(chat.MessageSchema, { id: "m1", text: "なに？" });
    await openComposer({ mayShowOnce: (files) => files.length > 0, replyTo });
    expect(screen.queryByTestId("once-hint")).toBeNull();
    await fireEvent(screen.getByTestId("once-switch"), "valueChange", true);
    expect(screen.getByTestId("once-hint")).toHaveTextContent(/スクリーンショット/);
    jest.mocked(send).mockClear();
    await fireEvent.press(screen.getByTestId("composer-send"));
    const drafts = jest.mocked(send).mock.calls.map(([, , draft]) => draft);
    expect(drafts).toMatchObject([
      { text: "", files: [{ name: "a.png" }], viewOnce: true, replyTo: { id: "m1" } },
      { text: "", files: [{ name: "b.png" }], viewOnce: true, replyTo: undefined },
      { text: "みて", files: [], replyTo: undefined },
    ]);
    expect(drafts[2]?.viewOnce).toBeUndefined();
  });

  it("says that a message request takes no files when some were shared to it", async () => {
    useHanded.getState().hand("chat:c1", {
      text: "みて",
      files: [{ kind: "image", uri: "file:///a.png", name: "a.png", contentType: "image/png" }],
    });
    said.mockClear();
    await openComposer({ requestLeft: 2 });
    expect(said).toHaveBeenCalledWith("承認されるまではテキストとスタンプだけ送れるよ");
  });

  it("takes words alone while a message request waits, and nothing once its messages are used up", async () => {
    const view = await openComposer({ requestLeft: 2, waits: <Text>まってる</Text> });
    expect(screen.getByText("まってる")).toBeOnTheScreen();
    // Words, stamps and polls only: no photo, and no voice message in the send button's place.
    expect(screen.queryByTestId("composer-camera")).toBeNull();
    expect(screen.queryByTestId("composer-voice")).toBeNull();
    // The one thing left to add is the button itself.
    expect(screen.queryByTestId("composer-add")).toBeNull();
    expect(screen.getByTestId("composer-poll")).toBeEnabled();
    await view.show({ requestLeft: 0, waits: <Text>まってる</Text> });
    expect(screen.getByText("まってる")).toBeOnTheScreen();
    expect(screen.queryByTestId("composer-input")).toBeNull();
  });

  it("keeps an edit in the field until the server has it", async () => {
    const onCancel = jest.fn();
    const editing = create(chat.MessageSchema, { id: "m1", text: "なおす前" });
    jest.mocked(editMessage).mockRejectedValueOnce(new Error("offline"));
    await openComposer({ editing, onCancel });
    await fireEvent.changeText(field(), "なおした");
    await fireEvent.press(screen.getByTestId("composer-send"));
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(field().props.value).toBe("なおした");
    expect(onCancel).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("composer-send"));
    await waitFor(() => expect(onCancel).toHaveBeenCalled());
  });

  /** Sends the change of `editing` to `words`, and leaves the server's answer to the test. */
  const saveHeld = async (words: string) => {
    let answer = () => {};
    jest.mocked(editMessage).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          answer = () => resolve(undefined as never);
        }),
    );
    await fireEvent.changeText(field(), words);
    await fireEvent.press(screen.getByTestId("composer-send"));
    return () => act(async () => answer());
  };

  it("keeps what is typed while an edit is being saved, for another change of it", async () => {
    const onCancel = jest.fn();
    const editing = create(chat.MessageSchema, { id: "m1", text: "なおす前" });
    await openComposer({ editing, onCancel });
    const answer = await saveHeld("なおした");
    await fireEvent.changeText(field(), "なおした、もっと");
    await answer();
    expect(field().props.value).toBe("なおした、もっと");
    expect(onCancel).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("composer-send"));
    await waitFor(() => expect(onCancel).toHaveBeenCalled());
    expect(editMessage).toHaveBeenLastCalledWith(expect.anything(), editing, "なおした、もっと");
  });

  it("leaves the talk's own words alone when an edit was left before it was saved", async () => {
    const onCancel = jest.fn();
    const view = await openComposer();
    await fireEvent.changeText(field(), "とちゅう");
    await view.show({
      editing: create(chat.MessageSchema, { id: "m1", text: "なおす前" }),
      onCancel,
    });
    const answer = await saveHeld("なおした");
    await view.show({ onCancel });
    await answer();
    expect(field().props.value).toBe("とちゅう");
    expect(loadDraft(draftKey.talk("c1", false))).toBe("とちゅう");
  });

  it("keeps new words for each message, apart from the talk's own, until they are given up", async () => {
    const one = create(chat.MessageSchema, { id: "m1", text: "ひとつめ" });
    const two = create(chat.MessageSchema, { id: "m2", text: "ふたつめ" });
    const onCancel = jest.fn();
    const view = await openComposer();
    await fireEvent.changeText(field(), "とちゅう");
    await view.show({ editing: one, onCancel });
    expect(field().props.value).toBe("ひとつめ");
    await fireEvent.changeText(field(), "なおした");
    await view.show({ editing: two, onCancel });
    expect(field().props.value).toBe("ふたつめ");
    await view.unmount();

    const again = await openComposer({ editing: one, onCancel });
    expect(field().props.value).toBe("なおした");
    await fireEvent.press(screen.getByTestId("composer-cancel"));
    await answerNextConfirm(false);
    expect(field().props.value).toBe("なおした");
    await fireEvent.press(screen.getByTestId("composer-cancel"));
    await answerNextConfirm(true);
    await waitFor(() => expect(onCancel).toHaveBeenCalled());
    await again.show({});
    expect(field().props.value).toBe("とちゅう");
    await again.show({ editing: one });
    expect(field().props.value).toBe("ひとつめ");
  });

  it("brings nothing into view when an answer or an edit is given up, only when something was sent", async () => {
    const onCancel = jest.fn();
    const onSent = jest.fn();
    const old = create(chat.MessageSchema, { id: "m1", text: "むかしの話" });
    const view = await openComposer({ replyTo: old, onCancel, onSent });
    await fireEvent.press(screen.getByTestId("composer-cancel"));
    expect(onCancel).toHaveBeenCalledTimes(1);
    await view.show({ editing: old, onCancel, onSent });
    await fireEvent.press(screen.getByTestId("composer-cancel"));
    await waitFor(() => expect(onCancel).toHaveBeenCalledTimes(2));
    expect(onSent).not.toHaveBeenCalled();
    await view.show({ replyTo: old, onCancel, onSent });
    await fireEvent.changeText(field(), "なつかしい");
    await fireEvent.press(screen.getByTestId("composer-send"));
    expect(onSent).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(3);
  });

  it("lets a photo's caption be edited away, and no other text", async () => {
    const photo = create(chat.MessageSchema, {
      id: "m1",
      text: "そら",
      kind: chat.MessageKind.MEDIA,
    });
    const view = await openComposer({ editing: photo });
    await fireEvent.changeText(field(), "");
    expect(screen.getByTestId("composer-send")).not.toBeDisabled();
    await view.show({ editing: create(chat.MessageSchema, { id: "m2", text: "やあ" }) });
    await fireEvent.changeText(field(), "");
    expect(screen.getByTestId("composer-send")).toBeDisabled();
  });

  // An iCloud photo may not download: the tap says so instead of nothing.
  it("says the library could not open the photo", async () => {
    jest.mocked(ImagePicker.launchImageLibraryAsync).mockRejectedValueOnce(new Error("no photo"));
    await openComposer();
    await fireEvent.press(screen.getByTestId("composer-add"));
    await fireEvent.press(screen.getByTestId("sheet-library"));
    expect(said).toHaveBeenCalledWith("ファイルを読み込めなかったよ。もう一度えらんでね");
  });

  it("sends a photo taken with the camera, as it is", async () => {
    await openComposer();
    await fireEvent.press(screen.getByTestId("composer-add"));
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
    await fireEvent.press(screen.getByTestId("composer-add"));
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
    await fireEvent.press(screen.getByTestId("composer-add"));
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
    await fireEvent.press(screen.getByTestId("composer-add"));
    await fireEvent.press(screen.getByTestId("sheet-file"));
    await waitFor(() => expect(screen.getByTestId("composer-files")).toBeOnTheScreen());
    await fireEvent.press(screen.getByTestId("composer-add"));
    await fireEvent.press(screen.getByTestId("sheet-file"));
    await waitFor(() => expect(said).toHaveBeenCalledWith("写真はライブラリからえらんでね"));
    await fireEvent.press(screen.getByTestId("composer-send"));
    expect(send).toHaveBeenCalledWith(
      expect.anything(),
      "c1",
      expect.objectContaining({ files: [expect.objectContaining({ kind: "image" })] }),
    );
  });

  it("offers files only in a secret talk, and says at once that one is too large for it", async () => {
    jest
      .mocked(DocumentPicker.getDocumentAsync)
      .mockResolvedValueOnce(picked("しおり.pdf", "application/pdf"));
    await openComposer({ secret: true });
    await fireEvent.press(screen.getByTestId("composer-add"));
    expect(screen.queryByTestId("sheet-place")).toBeNull();
    expect(screen.queryByTestId("sheet-poll")).toBeNull();
    expect(screen.queryByTestId("sheet-miniApp")).toBeNull();
    await fireEvent.press(screen.getByTestId("sheet-file"));
    await waitFor(() => expect(said).toHaveBeenCalledWith(expect.stringContaining("2.05\u00a0kB")));
    expect(screen.queryByTestId("composer-files")).toBeNull();
  });

  it("sends the place under the pin, with the name given", async () => {
    await openComposer();
    await fireEvent.press(screen.getByTestId("composer-add"));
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
    expect(await screen.findByTestId("suggestion-mio")).toBeTruthy();
    expect(screen.getByTestId("suggestion-all")).toBeTruthy();
    expect(screen.getByTestId("suggestion-riku")).toBeTruthy();
    expect(screen.queryByTestId("suggestion-me")).toBeNull();
    await fireEvent.changeText(field(), "@ri");
    await caretAt(3);
    expect(screen.queryByTestId("suggestion-mio")).toBeNull();
    await fireEvent.press(screen.getByTestId("suggestion-riku"));
    expect(field().props.value).toBe("@riku ");
    expect(screen.queryByTestId("composer-suggestions")).toBeNull();
  });

  it("finds a member by the name shown, and offers nobody outside a group", async () => {
    const view = await openComposer({ group: true });
    await fireEvent.changeText(field(), "ねえ @");
    await caretAt(4);
    expect(await screen.findByTestId("suggestion-mio")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("suggestion-all"));
    expect(field().props.value).toBe("ねえ @all ");
    await view.unmount();
    clearDrafts();
    await openComposer();
    await fireEvent.changeText(field(), "@");
    await caretAt(1);
    expect(screen.queryByTestId("composer-suggestions")).toBeNull();
  });
});

describe("a voice message", () => {
  const recorder = {
    isRecording: false,
    uri: "file:///cache/voice.m4a",
    seconds: 3,
    prepareToRecordAsync: jest.fn(async () => {}),
    record: jest.fn(() => {
      recorder.isRecording = true;
    }),
    pause: jest.fn(() => {
      recorder.isRecording = false;
    }),
    stop: jest.fn(async () => {
      recorder.isRecording = false;
    }),
    getStatus: () => ({ durationMillis: recorder.seconds * 1000, metering: -6 }),
    release: jest.fn(),
  };
  beforeEach(() => {
    jest.clearAllMocks();
    recorder.seconds = 3;
    jest.mocked(AudioModule.AudioRecorder).mockImplementation(() => recorder as never);
  });
  const activate = (testID: string) =>
    fireEvent(screen.getByTestId(testID), "accessibilityAction", {
      nativeEvent: { actionName: "activate" },
    });

  it("is recorded until the button is tapped again, and goes out by itself", async () => {
    await openComposer();
    await activate("composer-voice");
    expect(await screen.findByTestId("voice-recording")).toBeOnTheScreen();
    expect(screen.queryByTestId("composer-input")).toBeNull();
    await activate("voice-send");
    await waitFor(() =>
      expect(send).toHaveBeenCalledWith(
        expect.anything(),
        "c1",
        expect.objectContaining({
          text: "",
          files: [
            expect.objectContaining({
              kind: "audio",
              uri: "file:///cache/voice.m4a",
              type: "audio/mp4",
              durationSeconds: 3,
              waveform: expect.any(Uint8Array),
            }),
          ],
        }),
      ),
    );
    expect(recorder.release).toHaveBeenCalled();
    expect(screen.getByTestId("composer-input")).toBeOnTheScreen();
  });

  it("is thrown away with the bin, when it is too short, and when the conversation is left", async () => {
    await openComposer();
    await activate("composer-voice");
    await fireEvent.press(await screen.findByTestId("voice-cancel"));
    await waitFor(() => expect(recorder.release).toHaveBeenCalledTimes(1));
    expect(said).not.toHaveBeenCalled();

    recorder.seconds = 0.2;
    await activate("composer-voice");
    await screen.findByTestId("voice-recording");
    await activate("voice-send");
    await waitFor(() => expect(said).toHaveBeenCalled());

    await activate("composer-voice");
    await screen.findByTestId("voice-recording");
    await screen.unmount();
    await waitFor(() => expect(recorder.release).toHaveBeenCalledTimes(3));
    expect(send).not.toHaveBeenCalled();
  });

  it("waits while the app is in the background", async () => {
    const listeners = new Set<(state: "active" | "background") => void>();
    const change = (state: "active" | "background") => {
      for (const listener of listeners) listener(state);
    };
    const listen = jest.mocked(AppState.addEventListener);
    listen.mockImplementation((_, listener) => {
      listeners.add(listener as typeof change);
      return { remove: () => listeners.delete(listener as typeof change) } as never;
    });
    await openComposer();
    await activate("composer-voice");
    await screen.findByTestId("voice-recording");
    change("background");
    expect(recorder.pause).toHaveBeenCalled();
    change("active");
    expect(recorder.record).toHaveBeenCalledTimes(2);
    await fireEvent.press(screen.getByTestId("voice-cancel"));
    listen.mockImplementation(() => ({ remove: jest.fn() }) as never);
  });

  it("says why it could not start", async () => {
    recorder.prepareToRecordAsync.mockRejectedValueOnce(new Error("busy"));
    await openComposer();
    await activate("composer-voice");
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(screen.queryByTestId("voice-recording")).toBeNull();
    expect(recorder.release).toHaveBeenCalled();
  });
});

describe("the AI assistant in the composer", () => {
  it("is in the add sheet, for the draft as it is: ideas while empty, rewriting once typed", async () => {
    mockAssist = true;
    await openComposer();
    fireEvent.press(screen.getByTestId("composer-add"));
    expect(await screen.findByText("返信のヒントをもらう")).toBeTruthy();
    await fireEvent.changeText(field(), "5時に");
    expect(await screen.findByText("AIで書きかえる")).toBeTruthy();
  });

  it("has a button of its own where there is no add sheet, and none where the server has no AI", async () => {
    const editing = create(chat.MessageSchema, {
      id: "m1",
      kind: chat.MessageKind.TEXT,
      text: "5時に",
    });
    mockAssist = true;
    const view = await openComposer({ editing });
    expect(screen.getByTestId("composer-assist")).toBeTruthy();
    mockAssist = false;
    await view.show({ editing });
    expect(screen.queryByTestId("composer-assist")).toBeNull();
    // Nobody knows whether the server has one: the button stays and says so.
    mockAssist = "unknown";
    await view.show({ editing });
    await act(() => fireEvent.press(screen.getByTestId("composer-assist")));
    expect(said).toHaveBeenLastCalledWith(
      "使えるかまだ確認できてないよ。通信を確認して、少し待ってからためしてね",
    );
  });
});

describe("the commands of mini apps", () => {
  const WARIKAN = create(dev.MiniAppSchema, {
    appId: "0193b7a2-1c2d-7e3f-8a9b-000000000001",
    name: "割り勘",
    origin: "https://apps.example",
    commands: [
      { name: "warikan", description: "みんなで割る", path: "/new" },
      { name: "wari", description: "ひとりぶん", path: "/" },
    ],
  });
  /** The list of commands, answered when the test says so. */
  const later = () => {
    let answer: (miniApps: dev.MiniApp[]) => void = () => {};
    const read = new Promise<dev.MiniApp[]>((resolve) => {
      answer = resolve;
    });
    myMiniApps = () => read;
    return answer;
  };
  const write = async (text: string) => {
    await fireEvent.changeText(field(), text);
    await caretAt(text.length);
  };
  const sendIt = () => fireEvent.press(screen.getByTestId("composer-send"));
  const sent = () => jest.mocked(send).mock.calls.map(([, , draft]) => draft.text);
  const opened = (p: string) => ({
    pathname: "/miniapps/[id]",
    params: { id: WARIKAN.appId, p, c: "c1" },
  });

  beforeEach(() => {
    myMiniApps = async () => [WARIKAN];
    jest.mocked(send).mockClear();
    jest.mocked(router.push).mockClear();
  });

  it("offers them on a slash, direct and in a group, and one picked opens and posts nothing", async () => {
    for (const group of [false, true]) {
      jest.mocked(router.push).mockClear();
      const view = await openComposer({ group });
      await write("/");
      expect(await screen.findByLabelText("/warikan 割り勘 · みんなで割る")).toBeTruthy();
      await write("/warik");
      expect(screen.queryByTestId("suggestion-wari")).toBeNull();
      await fireEvent.press(screen.getByTestId("suggestion-warikan"));
      expect(router.push).toHaveBeenCalledTimes(1);
      expect(router.push).toHaveBeenCalledWith(opened("/new"));
      expect(field().props.value).toBe("");
      expect(loadDraft("c1")).toBe("");
      await view.unmount();
    }
    expect(send).not.toHaveBeenCalled();
  });

  it("opens the one sent with what stands after its name, posting nothing", async () => {
    await openComposer();
    await write("/wari 3000");
    await sendIt();
    await waitFor(() => expect(router.push).toHaveBeenCalledWith(opened("/?text=3000")));
    expect(send).not.toHaveBeenCalled();
    expect(field().props.value).toBe("");
  });

  it("sends a text that names none as the text it is, once", async () => {
    await openComposer();
    await write("/shrug ね");
    await sendIt();
    await waitFor(() => expect(sent()).toEqual(["/shrug ね"]));
    expect(router.push).not.toHaveBeenCalled();
    expect(field().props.value).toBe("");
  });

  it("sends it as a text when the commands cannot be read", async () => {
    myMiniApps = async () => {
      throw new Error("offline");
    };
    await openComposer();
    await write("/wari 3000");
    await sendIt();
    await waitFor(() => expect(sent()).toEqual(["/wari 3000"]));
    expect(router.push).not.toHaveBeenCalled();
  });

  it("sends one message for two taps while the commands are read, and keeps the words typed then", async () => {
    const answer = later();
    await openComposer();
    await write("/x");
    await sendIt();
    await sendIt();
    expect(send).not.toHaveBeenCalled();
    await write("/x つぎ");
    await act(async () => answer([WARIKAN]));
    await waitFor(() => expect(sent()).toEqual(["/x"]));
    expect(field().props.value).toBe(" つぎ");
  });

  it("opens nothing once the conversation was left, and keeps the text", async () => {
    const answer = later();
    const view = await openComposer();
    await write("/wari 3000");
    await sendIt();
    await view.unmount();
    await act(async () => answer([WARIKAN]));
    expect(router.push).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
    expect(loadDraft("c1")).toBe("/wari 3000");
  });

  it("has none where no mini app is taken: a secret talk, a request, an edit", async () => {
    const editing = create(chat.MessageSchema, { id: "m1", text: "なおす前" });
    const read = jest.fn(async () => [WARIKAN]);
    myMiniApps = read;
    for (const props of [{ secret: true }, { requestLeft: 2 }, { editing }]) {
      const view = await openComposer(props);
      await write("/wari");
      await act(async () => {});
      expect(screen.queryByTestId("composer-suggestions")).toBeNull();
      await view.unmount();
      clearDrafts();
    }
    expect(read).not.toHaveBeenCalled();
  });

  it("sends the words of a file as its words", async () => {
    useHanded.getState().hand("chat:c1", {
      text: "/wari",
      files: [{ kind: "image", uri: "file:///a.png", name: "a.png", contentType: "image/png" }],
    } as never);
    await openComposer();
    await sendIt();
    await waitFor(() => expect(sent()).toEqual(["/wari"]));
    expect(router.push).not.toHaveBeenCalled();
  });

  it("opens under slow mode, which holds up only what is posted", async () => {
    const among = {
      conversation: create(chat.ConversationSchema, {
        id: "c1",
        kind: chat.ConversationKind.ANONYMOUS_GROUP,
        slowModeSeconds: 30,
        viewer: {
          role: chat.MemberRole.MEMBER,
          nextPostAt: fromDate(new Date(Date.now() + 25_000)),
        },
      }),
      me: { id: "u1", displayName: "キツネ", persona: { emoji: "🦊", color: 3 } } as never,
    };
    await openComposer({ group: true, among });
    await write("/x");
    await act(async () => {});
    expect(screen.queryByTestId("composer-send")).toBeNull();
    await write("/wari");
    await fireEvent.press(await screen.findByTestId("composer-send"));
    await waitFor(() => expect(router.push).toHaveBeenCalledTimes(1));
    expect(send).not.toHaveBeenCalled();
  });
});

describe("in an anonymous group", () => {
  const me = {
    id: "u1",
    displayName: "のんびりギツネ",
    persona: { emoji: "🦊", color: 3 },
  } as never;
  const among = (role: chat.MemberRole, extra: object = {}, viewer: object = {}) => ({
    conversation: create(chat.ConversationSchema, {
      id: "c1",
      kind: chat.ConversationKind.ANONYMOUS_GROUP,
      name: "そうだん室",
      viewer: { role, ...viewer },
      ...extra,
    }),
    me,
  });
  const write = async (text: string) => {
    await fireEvent.changeText(screen.getByTestId("composer-input"), text);
    await fireEvent.press(screen.getByTestId("composer-send"));
  };
  afterEach(() => {
    mockOutgoing = [];
  });

  it("lets a manager post as the group, and only then says so", async () => {
    await openComposer({ group: true, among: among(chat.MemberRole.OWNER) });
    expect(screen.getByText("のんびりギツネとして送る")).toBeTruthy();
    await write("わたし");
    expect(jest.mocked(send).mock.lastCall?.[2]).toMatchObject({ asGroup: false });
    await fireEvent.press(screen.getByTestId("post-as"));
    await fireEvent.press(screen.getByTestId("sheet-post-as-group"));
    expect(await screen.findByText("そうだん室として送る")).toBeTruthy();
    await write("おしらせ");
    expect(jest.mocked(send).mock.lastCall?.[2]).toMatchObject({ text: "おしらせ", asGroup: true });
  });

  it("posts as the group by itself where only managers post", async () => {
    await openComposer({
      group: true,
      among: among(chat.MemberRole.ADMIN, { onlyManagersPost: true }),
    });
    await write("おしらせ");
    expect(jest.mocked(send).mock.lastCall?.[2]).toMatchObject({ asGroup: true });
  });

  it("says nothing of Tokuly Bot, which is not there, as it does in every other group", async () => {
    await openComposer({ group: true });
    await fireEvent.changeText(field(), "@tokuly_bot なにがいい？");
    expect(await screen.findByTestId("bot-mention-hint")).toBeTruthy();
    await screen.unmount();
    await openComposer({ group: true, among: among(chat.MemberRole.MEMBER) });
    await fireEvent.changeText(field(), "@tokuly_bot なにがいい？");
    await act(async () => {});
    expect(screen.queryByTestId("bot-mention-hint")).toBeNull();
  });

  it("offers a member neither", async () => {
    await openComposer({ group: true, among: among(chat.MemberRole.MEMBER) });
    expect(screen.queryByTestId("post-as")).toBeNull();
    expect(screen.queryByTestId("slow-mode")).toBeNull();
  });

  it("keeps what is written under slow mode until it may go", async () => {
    const nextPostAt = fromDate(new Date(Date.now() + 25_000));
    const slow = { slowModeSeconds: 30 };
    await openComposer({
      group: true,
      among: among(chat.MemberRole.MEMBER, slow, { nextPostAt }),
    });
    expect(screen.getByText("スローモード · 30秒")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("composer-input"), "つぎ");
    expect(screen.queryByTestId("composer-send")).toBeNull();
    expect(screen.getByLabelText(/^あと0:2[45]で送れるよ$/)).toBeTruthy();
    expect(screen.getByTestId("composer-input").props.value).toBe("つぎ");
  });

  it("waits for the last message to be there before the next, under slow mode only", async () => {
    mockOutgoing = [{ status: "sending" }];
    const view = await openComposer({
      group: true,
      among: among(chat.MemberRole.MEMBER, { slowModeSeconds: 30 }),
    });
    expect(screen.getByTestId("slow-mode-wait")).toBeTruthy();
    await view.show({ group: true, among: among(chat.MemberRole.OWNER, { slowModeSeconds: 30 }) });
    expect(screen.queryByTestId("slow-mode-wait")).toBeNull();
  });
});
