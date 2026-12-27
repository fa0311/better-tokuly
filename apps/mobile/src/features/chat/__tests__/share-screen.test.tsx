import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create, social } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { ShareToChatScreen } from "../share-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));

const group = (id: string, name: string, kind = chat.ConversationKind.GROUP) =>
  create(chat.ConversationSchema, {
    id,
    name,
    kind,
    viewer: { requestState: chat.RequestState.ACCEPTED },
  });

const URL = "https://tokuly.test/places/p1";

function server() {
  const sent: { conversationId: string; text: string }[] = [];
  const client = {
    service: () => ({
      listConversations: async () => ({
        conversations: [
          group("c1", "テニス部"),
          group("c2", "3年B組"),
          group("s1", "", chat.ConversationKind.SECRET_GROUP),
        ],
        page: { nextCursor: "" },
      }),
      getUnreadCounts: async () => ({}),
      listFriends: async ({ query }: { query: string }) =>
        create(social.ListFriendsResponseSchema, {
          friends: ["ren", "refuses"]
            .filter((handle) => handle.includes(query))
            .map((handle) => ({
              user: { id: handle, handle, displayName: handle },
              reach: { messages: handle !== "refuses", calls: false },
            })),
        }),
      openDirect: async ({ userId }: { userId: string }) => ({
        conversation: group(`with-${userId}`, userId),
      }),
      resolveLinks: async ({ urls }: { urls: string[] }) => ({
        targets: urls.map((url) => ({ url })),
      }),
      sendMessage: async (request: { conversationId: string; text: string }) => {
        sent.push({ conversationId: request.conversationId, text: request.text });
        return {};
      },
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "me", api: client } as never);
  jest.mocked(isActive).mockReturnValue(true);
  useSessionStore.setState({ state: { status: "signedIn", sessionId: "s1", me: {} } as never });
  return sent;
}

const show = () =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <ShareToChatScreen url={URL} title="駅前のクレープ屋" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

afterEach(() => jest.clearAllMocks());

describe("ShareToChatScreen", () => {
  it("sends the link, with a word of the sharer's, to the conversations picked", async () => {
    const sent = server();
    await show();
    // What is sent, and nothing goes until somewhere is picked.
    expect(await screen.findByText("駅前のクレープ屋")).toBeOnTheScreen();
    expect(screen.getByTestId("share-send")).toBeDisabled();
    await act(async () => fireEvent.press(await screen.findByTestId("share-to-c1")));
    // Nothing is sent into a secret talk through the server.
    expect(screen.queryByTestId("share-to-s1")).toBeNull();
    await act(() => fireEvent.changeText(screen.getByTestId("share-note"), "ここ行こう！"));
    await act(() => fireEvent.press(screen.getByTestId("share-send")));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(sent).toEqual([{ conversationId: "c1", text: `ここ行こう！\n${URL}` }]);
  });

  it("finds a friend nobody has written to yet, and opens the talk when it goes", async () => {
    const sent = server();
    await show();
    await screen.findByTestId("share-to-c1");
    await act(() => fireEvent.changeText(screen.getByTestId("share-search"), "ren"));
    await act(async () => fireEvent.press(await screen.findByTestId("share-to-friend-ren")));
    expect(screen.queryByTestId("share-to-c1")).toBeNull();
    await act(() => fireEvent.press(screen.getByTestId("share-send")));
    await waitFor(() => expect(sent).toEqual([{ conversationId: "with-ren", text: URL }]));
  });
});
