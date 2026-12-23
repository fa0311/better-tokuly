import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create, social } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { ChatListScreen } from "../chat-list-screen";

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
jest.mock("#/features/stories/tray", () => ({ StoryTray: () => null }));
jest.mock("#/features/plans/free/strip", () => ({ FreeRow: () => null }));
jest.mock("#/features/media/posts-pill", () => ({ PostsPill: () => null }));

const openDirect = jest.fn(async (_: { userId: string }) => ({ conversation: { id: "d1" } }));
let conversations: chat.Conversation[] = [];

const direct = (handle: string) =>
  create(chat.ConversationSchema, {
    id: `with-${handle}`,
    kind: chat.ConversationKind.DIRECT,
    members: [
      { id: "me", handle: "me" },
      { id: handle, handle, displayName: handle },
    ],
    viewer: { requestState: chat.RequestState.ACCEPTED },
  });

beforeEach(() => {
  jest.clearAllMocks();
  conversations = [];
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listConversations: async ({ filter }: { filter: chat.ConversationFilter }) =>
        create(chat.ListConversationsResponseSchema, {
          conversations: filter === chat.ConversationFilter.INBOX ? conversations : [],
        }),
      getUnreadCounts: async () => create(chat.GetUnreadCountsResponseSchema),
      listFriends: async ({ query }: { query: string }) =>
        create(social.ListFriendsResponseSchema, {
          friends: ["aoi", "aoba"]
            .filter((handle) => handle.includes(query))
            .map((handle) => ({ user: { id: handle, handle, displayName: handle } })),
        }),
      openDirect,
    }),
  } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: { user: { id: "me" } } } as never,
  });
});

const show = () =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <ChatListScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

test("an inbox with nothing in it offers to start a chat", async () => {
  await show();
  await fireEvent.press(await screen.findByTestId("chat-start"));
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
  expect(screen.queryByTestId("chat-start")).toBeNull();
});
