import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { ShareToChatScreen } from "../share-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));

const group = (id: string, name: string) =>
  create(chat.ConversationSchema, {
    id,
    name,
    kind: chat.ConversationKind.GROUP,
    viewer: { requestState: chat.RequestState.ACCEPTED },
  });

const URL = "https://tokuly.test/places/p1";

function server() {
  const sent: { conversationId: string; text: string }[] = [];
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listConversations: async () => ({
        conversations: [group("c1", "テニス部"), group("c2", "3年B組")],
        page: { nextCursor: "" },
      }),
      getUnreadCounts: async () => ({}),
      sendMessage: async (request: { conversationId: string; text: string }) => {
        sent.push({ conversationId: request.conversationId, text: request.text });
        return {};
      },
    }),
  } as never);
  return sent;
}

describe("ShareToChatScreen", () => {
  it("sends the link, with a word of the sharer's, to the conversations picked", async () => {
    const sent = server();
    useSessionStore.setState({
      state: { status: "signedIn", sessionId: "s1", me: {} } as never,
    });
    await render(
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
    await act(async () => fireEvent.press(await screen.findByTestId("share-to-テニス部")));
    await act(() => fireEvent.changeText(screen.getByTestId("share-note"), "ここ行こう！"));
    await act(() => fireEvent.press(screen.getByTestId("share-send")));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(sent).toEqual([{ conversationId: "c1", text: `ここ行こう！\n${URL}` }]);
  });
});
