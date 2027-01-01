import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create } from "@tokuly/api";
import { router } from "expo-router";
import { getSharedPayloads, useIncomingShare } from "expo-sharing";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { toast } from "#/components/toast";
import ShareBackground from "../background";
import { ShareScreen } from "../share-screen";
import { useHanded } from "../shared";

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
  usePathname: () => "/",
}));
// The system names a copy it never made of a file it was not let read.
jest.mock("expo-file-system", () => ({
  File: class {
    exists: boolean;
    constructor(uri: string) {
      this.exists = !uri.includes("kept-back");
    }
  },
}));
jest.mock("#/features/session/store", () => ({
  useMe: () => ({ user: { id: "me", handle: "me", displayName: "わたし" } }),
}));
jest.mock("#/components/toast", () => ({ toast: { error: jest.fn() }, WindowToaster: () => null }));
jest.mock("../keep", () => ({
  keepShared: async (shared: { text: string; files: { uri: string }[] }) => ({
    ...shared,
    files: shared.files.map((file) => ({ ...file, uri: `kept:${file.uri}` })),
  }),
}));
jest.mock("#/features/chat/conversation-row", () => ({ ConversationAvatar: () => null }));
jest.mock("#/features/chat/target-picker", () => ({
  TargetPicker: ({ onChange }: { onChange(picked: object[]): void }) => {
    const { Text } = jest.requireActual("react-native");
    return (
      <Text
        testID="find-aoi"
        onPress={() => onChange([{ key: "user:aoi", friend: { id: "aoi" } }])}
      >
        あおい
      </Text>
    );
  },
  openTargets: async () => ({ conversationIds: ["c9"], opened: [] }),
}));
jest.mock("#/features/session/as-account", () => ({
  asAccount: (act: (account: object) => unknown) => act({}),
}));
jest.mock("@tanstack/react-query", () => ({
  ...jest.requireActual("@tanstack/react-query"),
  useQueryClient: () => ({}),
}));
const mockConversations = [
  create(chat.ConversationSchema, {
    id: "c0",
    kind: chat.ConversationKind.GROUP,
    name: "おしらせ",
    onlyManagersPost: true,
  }),
  create(chat.ConversationSchema, { id: "c1", kind: chat.ConversationKind.GROUP, name: "部活" }),
  create(chat.ConversationSchema, {
    id: "c3",
    kind: chat.ConversationKind.ANONYMOUS_GROUP,
    name: "よるの相談",
    viewer: { personaId: "p1" },
  }),
];
jest.mock("#/features/chat/data", () => ({
  useWho: () => () => ({ displayName: "わくわくカメ", persona: { emoji: "🐢", color: 0 } }),
  useConversationList: () => ({
    isPending: false,
    data: { pages: [{ conversations: mockConversations }] },
  }),
}));

const clearSharedPayloads = jest.fn();
function incoming(payloads: object[]) {
  const answer = {
    sharedPayloads: payloads,
    resolvedSharedPayloads: payloads,
    clearSharedPayloads,
    isResolving: false,
    error: null,
    refreshSharePayloads: jest.fn(),
  };
  (useIncomingShare as jest.Mock).mockReturnValue(answer);
}
const text = { value: "見て！", shareType: "text", contentType: "text" };
const picture = {
  value: "content://a.png",
  shareType: "file",
  contentUri: "file:///cache/a.png",
  contentType: "file",
  contentMimeType: "image/png",
  originalName: "a.png",
  contentSize: 10,
};

beforeEach(() => {
  jest.clearAllMocks();
  useHanded.getState().clear();
});

describe("the share chooser", () => {
  it("hands what was shared to the chat's composer, and lets the system's copy go", async () => {
    incoming([text, picture]);
    await render(<ShareScreen />);
    await fireEvent.press(await screen.findByTestId("share-chat-部活"));
    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith({ pathname: "/chat/[id]", params: { id: "c1" } }),
    );
    expect(clearSharedPayloads).toHaveBeenCalled();
    // Another chat's composer gets nothing; this one gets it once, with the kept copies.
    expect(useHanded.getState().take("chat:c2")).toBeNull();
    const handed = useHanded.getState().take("chat:c1");
    expect(handed?.text).toBe("見て！");
    expect(handed?.files.map((file) => file.uri)).toEqual(["kept:file:///cache/a.png"]);
  });

  it("offers no talk one cannot write in, and finds any other, a friend nobody wrote to too", async () => {
    incoming([text]);
    await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <ShareScreen />
      </SafeAreaProvider>,
    );
    await screen.findByTestId("share-chat-部活");
    expect(screen.queryByTestId("share-chat-おしらせ")).toBeNull();
    await fireEvent.press(screen.getByTestId("share-find"));
    expect(await screen.findByTestId("find-open")).toBeDisabled();
    await fireEvent.press(screen.getByTestId("find-aoi"));
    await fireEvent.press(screen.getByTestId("find-open"));
    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith({ pathname: "/chat/[id]", params: { id: "c9" } }),
    );
    expect(useHanded.getState().take("chat:c9")?.text).toBe("見て！");
  });

  it("says who an anonymous group sees it from", async () => {
    incoming([text]);
    await render(<ShareScreen />);
    expect(await screen.findByText("わくわくカメとして送るよ")).toBeTruthy();
    expect(screen.getAllByText(/として送るよ/)).toHaveLength(2);
  });

  it("offers a story only for a picture or a video", async () => {
    incoming([text]);
    await render(<ShareScreen />);
    await screen.findByTestId("share-note");
    expect(screen.queryByTestId("share-story")).toBeNull();
    await fireEvent.press(screen.getByTestId("share-note"));
    await waitFor(() => expect(router.replace).toHaveBeenCalled());
    expect(useHanded.getState().take("note")?.text).toBe("見て！");
  });

  it("offers a document to a talk only, and a note again once there are words with it", async () => {
    const document = {
      ...picture,
      contentUri: "file:///cache/a.pdf",
      contentMimeType: "application/pdf",
    };
    incoming([document]);
    const alone = await render(<ShareScreen />);
    expect(await screen.findByTestId("share-chat-部活")).toBeTruthy();
    expect(screen.queryByTestId("share-note")).toBeNull();
    expect(screen.queryByTestId("share-story")).toBeNull();
    await alone.unmount();
    incoming([text, document]);
    await render(<ShareScreen />);
    expect(await screen.findByTestId("share-note")).toBeTruthy();
  });

  it("sends nothing anywhere when it is cancelled", async () => {
    incoming([text, picture]);
    await render(<ShareScreen />);
    await fireEvent.press(await screen.findByTestId("share-cancel"));
    expect(clearSharedPayloads).toHaveBeenCalled();
    expect(router.back).toHaveBeenCalled();
    expect(useHanded.getState().take("note")).toBeNull();
  });

  it("says a share it may not read before anywhere to send it is offered", async () => {
    const keptBack = { ...picture, contentUri: "file:///cache/kept-back.pdf" };
    incoming([{ ...keptBack, contentMimeType: "application/pdf" }]);
    await render(<ShareScreen />);
    expect(
      await screen.findByText("シェアするものを読みこめなかったよ。もう一度ためしてね"),
    ).toBeTruthy();
    expect(screen.queryByTestId("share-note")).toBeNull();
  });

  it("goes on with the rest when only a part cannot be read, and says so", async () => {
    incoming([picture, { ...picture, contentUri: "file:///cache/kept-back.png" }]);
    await render(<ShareScreen />);
    expect(await screen.findByTestId("share-preview")).toBeTruthy();
    expect(toast.error).toHaveBeenCalledTimes(1);
  });

  it("says so when nothing usable was shared", async () => {
    incoming([]);
    await render(<ShareScreen />);
    expect(await screen.findByText("シェアするものがないよ")).toBeTruthy();
  });
});

describe("what waits when an account is there", () => {
  it("opens the chooser once", async () => {
    (getSharedPayloads as jest.Mock).mockReturnValue([text]);
    const view = await render(<ShareBackground />);
    await view.rerender(<ShareBackground />);
    expect(router.push).toHaveBeenCalledTimes(1);
    expect(router.push).toHaveBeenCalledWith("/share");
  });

  it("opens nothing without a share, nor for one that arrives: its link does", async () => {
    (getSharedPayloads as jest.Mock).mockReturnValue([]);
    const view = await render(<ShareBackground />);
    (getSharedPayloads as jest.Mock).mockReturnValue([text]);
    await view.rerender(<ShareBackground />);
    expect(router.push).not.toHaveBeenCalled();
  });
});
