import { toBinary } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { chat, create, identity } from "@tokuly/api";
import { useLocalSearchParams } from "expo-router";
import { screen } from "expo-router/testing-library";
import { Text } from "react-native";
import { useTimeline } from "#/features/chat/data";
import { VAULT } from "#/features/session/vault";
import { resetApi } from "#/lib/api";
import { writeSecure } from "#/platform/secure-storage";
import { follow, renderApp } from "#/testing/app-layouts";
import { testQueryClient } from "#/testing/query";
import { startSession } from "../session";
import { useSessionStore } from "../store";

jest.mock("#/generated/seams/lifecycle", () => ({ __esModule: true, default: [] }));
jest.mock("expo-file-system", () => require("#/testing/files").fileSystem);

const DAY = 24 * 60 * 60_000;

/** The server, at the edge: how far the phone's clock is ahead of its own, and until when it takes the token it gave. */
let mockAhead = 0;
let mockEnds = 0;
/** What it was asked, in turn; a call it refused for its token with a mark. */
const mockAsked: string[] = [];
async function mockServer(input: string): Promise<Response> {
  const method = new URL(input).pathname.split("/").pop() ?? "";
  const now = Date.now() - mockAhead;
  const proto = (body: Uint8Array) =>
    new Response(body as BodyInit, { headers: { "content-type": "application/proto" } });
  if (method === "RefreshToken") {
    mockAsked.push(method);
    mockEnds = now + 15 * 60_000;
    const auth = create(identity.AuthResponseSchema, {
      accessToken: "access-me",
      refreshToken: "rt-me-2",
      accessTokenExpiresAt: timestampFromMs(mockEnds),
      sessionId: "s-me",
      me: { user: { id: "me", handle: "me" }, serverTime: timestampFromMs(now) },
    });
    return proto(toBinary(identity.AuthResponseSchema, auth));
  }
  if (method !== "ListMessages") return new Response(null, { status: 404 });
  if (now >= mockEnds) {
    mockAsked.push(`${method} refused`);
    return Response.json(
      { code: "unauthenticated", message: "sign in again" },
      { status: 401, headers: { "x-tokuly-error": "TOKEN_EXPIRED" } },
    );
  }
  mockAsked.push(method);
  const messages = [{ id: "m1", seq: 1n, text: "またあした！", createdAt: timestampFromMs(now) }];
  const answer = create(chat.ListMessagesResponseSchema, { messages });
  return proto(toBinary(chat.ListMessagesResponseSchema, answer));
}
jest.mock("expo/fetch", () => ({ fetch: (input: string) => mockServer(input) }));

let client: QueryClient;
function Messages() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useTimeline(id);
  return <Text>{data && `${id}: ${data.messages.map(({ text }) => text).join()}`}</Text>;
}
const Talk = () => (
  <QueryClientProvider client={client}>
    <Messages />
  </QueryClientProvider>
);

it.each([
  ["right", 0],
  ["a day ahead", DAY],
  ["a day behind", -DAY],
])("goes on with its token from page to page, the phone's clock %s", async (_, ahead) => {
  mockAhead = ahead;
  mockAsked.length = 0;
  client = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  resetApi();
  useSessionStore.setState({ state: { status: "unknown" } });
  await writeSecure(VAULT.active, "rt-me");
  await startSession();
  await renderApp({ "chat/[id]/index": Talk });
  for (const id of ["c1", "c2", "c3"]) {
    await follow(`tokuly://chat/${id}`);
    await screen.findByText(`${id}: またあした！`);
  }
  expect(mockAsked).toEqual(["RefreshToken", "ListMessages", "ListMessages", "ListMessages"]);
});
