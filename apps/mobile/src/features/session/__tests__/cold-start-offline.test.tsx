import { toBinary } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { onlineManager } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react-native";
import { chat, create, fromDate, identity } from "@tokuly/api";
import { AppState, Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { OfflineNote } from "#/components/offline-note";
import { useConversationList, useTimeline } from "#/features/chat/data";
import { VAULT } from "#/features/session/vault";
import { resetApi } from "#/lib/api";
import { writeSecure } from "#/platform/secure-storage";
import { files } from "#/testing/files";
import { AccountScope } from "../account-scope";
import { startSession } from "../session";
import { useSessionStore } from "../store";

jest.mock("#/generated/seams/lifecycle", () => ({ __esModule: true, default: [] }));
jest.mock("expo-file-system", () => require("#/testing/files").fileSystem);

/** The server, at the edge: it answers until the phone goes into the tunnel. */
let mockReachable = true;
const mockAsked: string[] = [];
const proto = (body: Uint8Array) =>
  new Response(body as BodyInit, {
    status: 200,
    headers: { "content-type": "application/proto" },
  });
async function mockServer(input: string): Promise<Response> {
  const method = new URL(input).pathname.split("/").pop() ?? "";
  if (!mockReachable) throw new TypeError("Network request failed");
  mockAsked.push(method);
  if (method === "RefreshToken")
    return proto(
      toBinary(
        identity.AuthResponseSchema,
        create(identity.AuthResponseSchema, {
          accessToken: "access-me",
          refreshToken: "rt-me-2",
          accessTokenExpiresAt: timestampFromMs(Date.now() + 15 * 60_000),
          sessionId: "s-me",
          me: { user: { id: "me", handle: "me" } },
        }),
      ),
    );
  if (method === "ListConversations")
    return proto(
      toBinary(
        chat.ListConversationsResponseSchema,
        create(chat.ListConversationsResponseSchema, {
          conversations: [
            {
              id: "c1",
              kind: chat.ConversationKind.GROUP,
              name: "放課後メンバー",
              lastSeq: 1n,
              lastActivityAt: fromDate(new Date(2026, 10, 3)),
              viewer: { requestState: chat.RequestState.ACCEPTED, readSeq: 1n },
            },
          ],
        }),
      ),
    );
  if (method === "ListMessages")
    return proto(
      toBinary(
        chat.ListMessagesResponseSchema,
        create(chat.ListMessagesResponseSchema, {
          messages: [
            {
              id: "m1",
              conversationId: "c1",
              seq: 1n,
              text: "またあした！",
              createdAt: fromDate(new Date(2026, 10, 3)),
            },
          ],
        }),
      ),
    );
  if (method === "GetUnreadCounts")
    return proto(
      toBinary(chat.GetUnreadCountsResponseSchema, create(chat.GetUnreadCountsResponseSchema)),
    );
  return new Response(null, { status: 404 });
}
jest.mock("expo/fetch", () => ({ fetch: (input: string) => mockServer(input) }));

/** What the chat tab and a conversation draw from: the inbox and one message window. */
function Chats() {
  const list = useConversationList("inbox");
  const window = useTimeline("c1");
  return (
    <>
      <Text testID="list">
        {list.data?.pages.flatMap((page) => page.conversations.map((item) => item.name)).join()}
      </Text>
      <Text testID="messages">{window.data?.messages.map((item) => item.text).join()}</Text>
    </>
  );
}

const app = () =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <AccountScope>
        <Chats />
        <OfflineNote />
      </AccountScope>
    </SafeAreaProvider>,
  );

afterAll(() => onlineManager.setOnline(true));

test("a cold start with the network off shows the chat list and a conversation", async () => {
  const appState = jest.spyOn(AppState, "addEventListener");

  // Yesterday, with a network: signed in, the chats were read.
  await writeSecure(VAULT.active, "rt-me");
  await startSession();
  const yesterday = await app();
  await waitFor(() => expect(screen.getByTestId("list")).toHaveTextContent("放課後メンバー"));
  await waitFor(() => expect(screen.getByTestId("messages")).toHaveTextContent("またあした！"));
  // The app leaves the screen: what it holds is written.
  for (const [event, listener] of appState.mock.calls)
    if (event === "change") listener("background");
  await yesterday.unmount();
  expect([...files.keys()].some((path) => path.endsWith(".s-me.cache"))).toBe(true);

  // Today, in a tunnel: a new run of the app, and nothing answers.
  mockReachable = false;
  mockAsked.length = 0;
  onlineManager.setOnline(false);
  resetApi();
  useSessionStore.setState({ state: { status: "unknown" } });
  await startSession();
  // Not the sign-in screen: the account the app remembers, with the token it still holds.
  expect(useSessionStore.getState().state).toMatchObject({ status: "signedIn", sessionId: "s-me" });

  await app();
  await waitFor(() => expect(screen.getByTestId("list")).toHaveTextContent("放課後メンバー"));
  expect(screen.getByTestId("messages")).toHaveTextContent("またあした！");
  expect(screen.getByTestId("offline-note")).toHaveTextContent("オフラインです");
  expect(mockAsked).toEqual([]);
});
