import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create, social } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { ChatListScreen } from "../chat-list-screen";
import { showMessage } from "../data";
import { useJump } from "../jump";
import { forgetListView } from "../list-view";
import { type Outgoing, useOutbox } from "../outbox";

jest.mock("#/lib/api", () => ({
  api: jest.fn(),
  apiWith: jest.fn(),
  authClient: jest.fn(),
  profileClient: jest.fn(),
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useNavigation: () => ({ setOptions: jest.fn() }),
}));
jest.mock("../now-row", () => ({ NowRow: () => null }));

jest.mock("../data", () => ({
  ...jest.requireActual<object>("../data"),
  showMessage: jest.fn(async () => {}),
}));

let found: chat.SearchAllMessagesResponse;
const searchAllMessages = jest.fn(async (_: { query: string }) => found);
const listFriends = jest.fn(async ({ query }: { query: string }) =>
  create(social.ListFriendsResponseSchema, {
    friends: ["aoi", "aoba", "aono"]
      .filter((handle) => handle.includes(query))
      .map((handle) => ({
        user: { id: handle, handle, displayName: handle },
        reach: { messages: handle !== "aono", calls: false },
      })),
  }),
);
const openDirect = jest.fn(async (_: { userId: string }) => ({ conversation: { id: "d1" } }));
let conversations: chat.Conversation[] = [];
/** Talks the server has and lists nowhere. */
let unlisted: chat.Conversation[] = [];
const setMarkedUnread = jest.fn(async (request: { conversationId: string }) => ({
  state: readState({ ...request, version: 2n, markedUnread: true }),
}));
const readState = (state: { conversationId: string; version: bigint; markedUnread?: boolean }) =>
  create(chat.ReadStateSchema, {
    lastSeq: 1n,
    readSeq: 1n,
    requestState: chat.RequestState.ACCEPTED,
    ...state,
  });

const direct = (handle: string) =>
  create(chat.ConversationSchema, {
    id: `with-${handle}`,
    kind: chat.ConversationKind.DIRECT,
    members: [
      person({ id: "me", handle: "me" }),
      person({ id: handle, handle, displayName: handle }),
    ],
    lastSeq: 1n,
    viewer: { requestState: chat.RequestState.ACCEPTED, readSeq: 1n, version: 1n },
  });

beforeEach(() => {
  jest.clearAllMocks();
  conversations = [];
  unlisted = [];
  found = create(chat.SearchAllMessagesResponseSchema);
  useJump.getState().done();
  forgetListView();
  useOutbox.setState({ items: {} });
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getConversation: async ({ conversationId }: { conversationId: string }) =>
        create(chat.GetConversationResponseSchema, {
          conversation: unlisted.find(({ id }) => id === conversationId),
        }),
      listConversations: async ({ filter }: { filter: chat.ConversationFilter }) =>
        create(chat.ListConversationsResponseSchema, {
          conversations: filter === chat.ConversationFilter.INBOX ? conversations : [],
        }),
      getUnreadCounts: async () => create(chat.GetUnreadCountsResponseSchema),
      listFriends,
      openDirect,
      searchAllMessages,
      setMarkedUnread,
    }),
  } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: { user: { id: "me" } } } as never,
  });
});

const show = (client = testQueryClient()) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={client}>
        <ChatListScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

test("an inbox with nothing in it offers to start a chat", async () => {
  await show();
  await fireEvent.press(await screen.findByTestId("fill-newChat"));
  expect(router.push).toHaveBeenCalledWith("/new-chat");
});

test("a search finds the talks, and the friends without one, who open theirs", async () => {
  conversations = [direct("aoi"), direct("ren")];
  await show();
  expect(await screen.findByTestId("chat-swipe-with-ren")).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByTestId("chat-search"), "ao");
  await fireEvent.press(await screen.findByTestId("friend-aoba"));
  expect(screen.getByTestId("chat-swipe-with-aoi")).toBeOnTheScreen();
  expect(screen.queryByTestId("chat-swipe-with-ren")).toBeNull();
  // Aoi's talk is in the results already.
  expect(screen.queryByTestId("friend-aoi")).toBeNull();
  // Aono takes no messages.
  expect(screen.queryByTestId("friend-aono")).toBeNull();
  await waitFor(() =>
    expect(router.push).toHaveBeenCalledWith({ pathname: "/chat/[id]", params: { id: "d1" } }),
  );
  expect(openDirect).toHaveBeenCalledWith({ userId: "aoba" });
});

test("a search that finds nobody says so", async () => {
  conversations = [direct("ren")];
  await show();
  await screen.findByTestId("chat-swipe-with-ren");
  await fireEvent.changeText(screen.getByTestId("chat-search"), "zzz");
  expect(await screen.findByText("見つからなかったよ")).toBeOnTheScreen();
  expect(screen.queryByTestId("fill-newChat")).toBeNull();
});

test("a talk is marked as unread from its menu, and its row shows it", async () => {
  conversations = [direct("aoi"), direct("ren")];
  await show();
  await fireEvent(await screen.findByTestId("conversation-aoi"), "longPress");
  await fireEvent.press(await screen.findByText("未読にする"));
  expect(await screen.findByTestId("unread-mark-aoi")).toBeOnTheScreen();
  expect(setMarkedUnread).toHaveBeenCalledWith({ conversationId: "with-aoi", markedUnread: true });
  expect(screen.queryByTestId("unread-mark-ren")).toBeNull();
  // The menu now offers the way back.
  await fireEvent(screen.getByTestId("conversation-aoi"), "longPress");
  expect(await screen.findByText("既読にする")).toBeOnTheScreen();
});

const hit = (id: string, conversationId: string, text: string) => ({
  id,
  conversationId,
  kind: chat.MessageKind.TEXT,
  text,
  sender: person({ id: "aoi", handle: "aoi", displayName: "あおい" }),
});

test("a search finds messages by conversation, and a hit opens its conversation there", async () => {
  found = create(chat.SearchAllMessagesResponseSchema, {
    conversations: [
      {
        conversation: { id: "g1", kind: chat.ConversationKind.GROUP, name: "旅行" },
        messages: [hit("m9", "g1", "温泉の宿"), hit("m8", "g1", "温泉いこう")],
        count: 10,
      },
      { conversation: direct("ren"), messages: [hit("m3", "with-ren", "温泉たまご")], count: 1 },
    ],
  });
  await show();
  await fireEvent.changeText(screen.getByTestId("chat-search"), "温泉");
  expect(await screen.findByTestId("hits-旅行")).toBeOnTheScreen();
  expect(searchAllMessages.mock.calls.map(([request]) => request.query)).toEqual(["温泉"]);
  expect(screen.getByText("9+件")).toBeOnTheScreen();
  expect(screen.getByText("1件")).toBeOnTheScreen();
  // Only what the search leaves out has a way to the rest.
  expect(screen.queryByTestId("all-hits-with-ren")).toBeNull();

  await fireEvent.press(screen.getByTestId("result-m8"));
  await waitFor(() =>
    expect(router.push).toHaveBeenCalledWith({ pathname: "/chat/[id]", params: { id: "g1" } }),
  );
  expect(showMessage).toHaveBeenCalledWith(expect.anything(), "g1", "m8");
  expect(useJump.getState().target).toEqual({ conversationId: "g1", messageId: "m8" });

  await fireEvent.press(screen.getByTestId("all-hits-g1"));
  expect(router.push).toHaveBeenLastCalledWith({
    pathname: "/chat/[id]/search",
    params: { id: "g1", find: "温泉" },
  });
});

test("one kana is not asked for: the search says what it needs", async () => {
  conversations = [direct("ren")];
  await show();
  await screen.findByTestId("chat-swipe-with-ren");
  await fireEvent.changeText(screen.getByTestId("chat-search"), "の");
  expect(await screen.findByText("メッセージは2文字以上でさがせるよ")).toBeOnTheScreen();
  expect(searchAllMessages).not.toHaveBeenCalled();
});

test("messages that could not be searched say so and are asked for again", async () => {
  searchAllMessages.mockRejectedValueOnce(new Error("down"));
  found = create(chat.SearchAllMessagesResponseSchema, {
    conversations: [
      { conversation: direct("ren"), messages: [hit("m3", "with-ren", "温泉たまご")], count: 1 },
    ],
  });
  await show(testQueryClient({ defaultOptions: { queries: { retry: false } } }));
  await fireEvent.changeText(screen.getByTestId("chat-search"), "温泉");
  await fireEvent.press(await screen.findByText("もう一度"));
  expect(await screen.findByTestId("result-m3")).toBeOnTheScreen();
});

test("a talk's row says that a message in it is not sent, before what was said last", async () => {
  conversations = [direct("aoi"), direct("ren")];
  await show();
  await screen.findByTestId("conversation-aoi");
  const hold = (item: Partial<Outgoing>) =>
    act(async () =>
      useOutbox.setState({
        items: { "with-aoi": [{ files: [], ...item } as unknown as Outgoing] },
      }),
    );
  await hold({ status: "sending", waiting: true });
  expect(screen.getByTestId("conversation-aoi")).toHaveTextContent(/まだ送れていないよ/);
  expect(screen.getByTestId("conversation-ren")).not.toHaveTextContent(/まだ送れていないよ/);
  await hold({ status: "failed" });
  expect(screen.getByTestId("conversation-aoi")).toHaveTextContent(/送信できなかったよ/);
  await hold({ status: "sending" });
  expect(screen.getByTestId("conversation-aoi")).not.toHaveTextContent(/送/);
});

test("a talk nobody has written in has its row while its first message is not sent", async () => {
  conversations = [direct("ren")];
  unlisted = [{ ...direct("aoi"), lastSeq: 0n }];
  await show();
  await screen.findByTestId("conversation-ren");
  expect(screen.queryByTestId("conversation-aoi")).toBeNull();
  const hold = (items: Partial<Outgoing>[]) =>
    act(async () =>
      useOutbox.setState({
        items: {
          "with-aoi": items.map(
            (item) => ({ files: [], createdAt: Date.now(), ...item }) as unknown as Outgoing,
          ),
        },
      }),
    );
  await hold([{ status: "failed" }]);
  expect(await screen.findByTestId("conversation-aoi")).toHaveTextContent(/送信できなかったよ/);
  // Given up, the talk is as empty as before.
  await hold([]);
  expect(screen.queryByTestId("conversation-aoi")).toBeNull();
});

test("friends who could not be read are said to be so, not that nothing was found", async () => {
  await show(testQueryClient({ defaultOptions: { queries: { retry: false } } }));
  listFriends.mockRejectedValue(new Error("down"));
  await fireEvent.changeText(screen.getByTestId("chat-search"), "aoba");
  const again = await screen.findByText("もう一度");
  expect(screen.queryByText("🔍")).toBeNull();
  listFriends.mockImplementation(async () =>
    create(social.ListFriendsResponseSchema, {
      friends: [{ user: { id: "aoba", handle: "aoba" }, reach: { messages: true } }],
    }),
  );
  await fireEvent.press(again);
  expect(await screen.findByTestId("friend-aoba")).toBeOnTheScreen();
});
