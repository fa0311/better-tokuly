import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create, fromDate, media } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Linking } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { showMessage } from "../data";
import { useJump } from "../jump";
import { ChatMediaScreen, ChatPinsScreen, ChatSearchScreen } from "../panels";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({ useMe: () => ({ user: { id: "me" } }) }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), dismissTo: jest.fn() } }));
jest.mock("../data", () => ({
  ...jest.requireActual<object>("../data"),
  showMessage: jest.fn(async () => {}),
}));

const aoi = person({ id: "aoi", handle: "aoi", displayName: "あおい" });
const message = (id: string, text: string) =>
  create(chat.MessageSchema, {
    id,
    conversationId: "c1",
    kind: chat.MessageKind.TEXT,
    text,
    sender: aoi,
    pinned: true,
  });
const conversation = create(chat.ConversationSchema, {
  id: "c1",
  kind: chat.ConversationKind.GROUP,
  name: "放課後メンバー",
  members: [aoi],
  viewer: { requestState: chat.RequestState.ACCEPTED },
});

/** The server; with `switchOnWrite`, a write fails after the person switched accounts. */
function server(answers: Record<string, unknown>, options: { switchOnWrite?: boolean } = {}) {
  let switched = false;
  const sent: string[] = [];
  const service = {
    getConversation: async () => ({ conversation, readCursors: [] }),
    searchMessages: async (request: { query: string }) => {
      sent.push(`search ${request.query}`);
      if (answers.search instanceof Error) throw answers.search;
      return { messages: answers.search ?? [], page: { nextCursor: "" } };
    },
    listPinnedMessages: async () => ({ messages: answers.pinned ?? [], page: { nextCursor: "" } }),
    listSharedMedia: async (request: { filter: chat.SharedMediaFilter }) => ({
      items:
        (request.filter === chat.SharedMediaFilter.FILES
          ? answers.files
          : request.filter === chat.SharedMediaFilter.AUDIO
            ? answers.audio
            : answers.visuals) ?? [],
      page: { nextCursor: "" },
    }),
    getMessage: async () => ({ message: answers.message }),
    unpinMessage: async (request: { messageId: string }) => {
      sent.push(`unpin ${request.messageId}`);
      if (options.switchOnWrite) {
        switched = true;
        throw new Error("refused");
      }
      return { message: message(request.messageId, "") };
    },
  };
  const client = { service: () => service };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "me", api: client } as never);
  jest.mocked(isActive).mockImplementation(() => !switched);
  return sent;
}

async function show(children: ReactNode) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {children}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

afterEach(() => {
  jest.clearAllMocks();
  useJump.getState().done();
});

describe("searching a conversation", () => {
  it("asks for something to look for, then opens a hit in the conversation", async () => {
    const sent = server({ search: [message("m1", "あした何時？")] });
    await show(<ChatSearchScreen conversationId="c1" />);
    expect(screen.getByText("キーワードを入れてさがしてみよう")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("chat-search-input"), "あした");
    await fireEvent.press(await screen.findByTestId("result-m1"));
    expect(sent).toEqual(["search あした"]);
    await waitFor(() =>
      expect(router.dismissTo).toHaveBeenCalledWith({
        pathname: "/chat/[id]",
        params: { id: "c1" },
      }),
    );
    expect(showMessage).toHaveBeenCalledWith(expect.anything(), "c1", "m1");
    expect(useJump.getState().target).toEqual({ conversationId: "c1", messageId: "m1" });
  });

  it("says when nothing matched", async () => {
    server({ search: [] });
    await show(<ChatSearchScreen conversationId="c1" />);
    await fireEvent.changeText(screen.getByTestId("chat-search-input"), "ねこ");
    expect(await screen.findByText("見つからなかったよ")).toBeTruthy();
  });

  it("says why the search failed", async () => {
    server({ search: new Error("offline") });
    await show(<ChatSearchScreen conversationId="c1" />);
    await fireEvent.changeText(screen.getByTestId("chat-search-input"), "ねこ");
    expect(await screen.findByText("うまくいかなかったよ…もう一度ためしてね")).toBeTruthy();
  });
});

describe("the pins", () => {
  it("says there are none yet, and how to pin one", async () => {
    server({ pinned: [] });
    await show(<ChatPinsScreen conversationId="c1" />);
    expect(await screen.findByText("ピン留めはまだないよ")).toBeTruthy();
  });

  it("lists them, and a member unpins one", async () => {
    const sent = server({ pinned: [message("m1", "集合は駅前！")] });
    await show(<ChatPinsScreen conversationId="c1" />);
    expect(await screen.findByText("集合は駅前！")).toBeTruthy();
    await fireEvent.press(await screen.findByTestId("unpin-m1"));
    await waitFor(() => expect(sent).toEqual(["unpin m1"]));
  });

  it("says nothing to the next account when the unpin fails after a switch", async () => {
    const sent = server({ pinned: [message("m1", "集合は駅前！")] }, { switchOnWrite: true });
    await show(<ChatPinsScreen conversationId="c1" />);
    await fireEvent.press(await screen.findByTestId("unpin-m1"));
    await waitFor(() => expect(sent).toEqual(["unpin m1"]));
    expect(said).not.toHaveBeenCalled();
  });
});

describe("what was shared", () => {
  it.each([
    ["any message", {}, 2],
    ["one that disappears", { expiresAt: fromDate(new Date(Date.now() + 60_000)) }, 2],
    ["a POV answer nobody saved", { povReply: { requestId: "r", saved: false } }, 0],
  ])(
    "a video plays full screen; may it be kept, its message says: %s",
    async (_, message, buttons) => {
      const attachment = {
        assetId: "v",
        kind: media.AssetKind.VIDEO,
        status: media.AssetStatus.READY,
        video: { hlsUrl: "https://m/v.m3u8", mp4Url: "https://m/v.mp4" },
      };
      server({
        visuals: [create(chat.SharedMediaSchema, { messageId: "m3", senderId: "aoi", attachment })],
        message: create(chat.MessageSchema, {
          id: "m3",
          ...message,
        }),
      });
      await show(<ChatMediaScreen conversationId="c1" />);
      await fireEvent.press(await screen.findByTestId("media-m3"));
      expect(await screen.findByTestId("viewer-close")).toBeTruthy();
      await waitFor(() =>
        expect(screen.queryAllByTestId(/^media-(keep|sendOut)$/)).toHaveLength(buttons),
      );
    },
  );

  it("says there are no photos yet, and lists files: a press downloads one, its button shows it in the conversation", async () => {
    const opened = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    server({
      files: [
        create(chat.SharedMediaSchema, {
          messageId: "m2",
          senderId: "aoi",
          attachment: { assetId: "a1", fileName: "しおり.pdf", url: "https://m/a1.pdf" },
        }),
      ],
    });
    await show(<ChatMediaScreen conversationId="c1" />);
    expect(await screen.findByText("写真や動画はまだないよ")).toBeTruthy();
    await fireEvent.press(screen.getByText("ファイル"));
    await fireEvent.press(await screen.findByText("しおり.pdf"));
    expect(opened).toHaveBeenCalledWith("https://m/a1.pdf");
    expect(router.dismissTo).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("media-show-m2"));
    await waitFor(() => expect(router.dismissTo).toHaveBeenCalled());
    expect(useJump.getState().target).toEqual({ conversationId: "c1", messageId: "m2" });
  });

  it("a voice message has its player in the list, and its way to the conversation", async () => {
    server({
      audio: [
        create(chat.SharedMediaSchema, {
          messageId: "m4",
          senderId: "aoi",
          attachment: { assetId: "a2", kind: media.AssetKind.AUDIO, url: "https://m/a2.m4a" },
        }),
      ],
    });
    await show(<ChatMediaScreen conversationId="c1" />);
    await fireEvent.press(await screen.findByText("ボイス"));
    expect(await screen.findByTestId("voice-toggle")).toBeEnabled();
    expect(screen.getByText("あおい")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("media-show-m4"));
    await waitFor(() =>
      expect(useJump.getState().target).toEqual({ conversationId: "c1", messageId: "m4" }),
    );
  });
});
