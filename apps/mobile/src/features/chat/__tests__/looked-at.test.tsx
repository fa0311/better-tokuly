import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, screen, waitFor } from "@testing-library/react-native";
import { chat, create } from "@tokuly/api";
import { applyChatEvent } from "@tokuly/core/chat";
import { router } from "expo-router";
import { type ReactNode, useEffect, useState } from "react";
import { AppState } from "react-native";
import { FullScreenModal } from "#/components/full-screen-modal";
import { Sheet } from "#/components/sheet";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { page, renderApp } from "#/testing/app-layouts";
import { testQueryClient } from "#/testing/query";
import { ConversationScreen } from "../conversation-screen";
import { chatSync } from "../data";
import { useLive } from "../live";

const mockPresence = jest.fn();
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    sendConversationPresence: mockPresence,
    sendTyping: jest.fn(),
    onFrame: () => () => {},
    onEvent: () => () => {},
  }),
}));
jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-crypto", () => ({ randomUUID: () => "nonce-1" }));
jest.mock("livekit-client", () => ({
  RoomEvent: new Proxy({}, { get: (_target, name) => String(name) }),
  DisconnectReason: {},
}));
jest.mock("#/lib/livekit", () => ({ openRoom: jest.fn(), closeRoom: jest.fn() }));
// The real list draws nothing without a layout: this one has loaded and stands at the newest message.
jest.mock("@shopify/flash-list", () => {
  const { useEffect: mockEffect } = jest.requireActual("react");
  return {
    ...jest.requireActual("@shopify/flash-list"),
    FlashList: ({ onLoad }: { onLoad?(): void }) => {
      mockEffect(() => onLoad?.(), []);
      return null;
    },
  };
});

const user = (id: string) => ({ id, handle: id, displayName: id.toUpperCase() });
const person = (id: string) => ({ who: { case: "account" as const, value: user(id) } });
const message = (seq: number) =>
  create(chat.MessageSchema, {
    id: `m${seq}`,
    conversationId: "c1",
    seq: BigInt(seq),
    kind: chat.MessageKind.TEXT,
    sender: person("aoi"),
    text: `message ${seq}`,
    createdAt: { seconds: BigInt(1_790_000_000 + seq) },
  });

const read: string[] = [];
let queryClient: QueryClient;
let layer: (which: "sheet" | "modal" | null) => void;

/** What a person opens over the talk without leaving it. */
function Layers() {
  const [open, setOpen] = useState<"sheet" | "modal" | null>(null);
  useEffect(() => {
    layer = setOpen;
  }, []);
  return (
    <>
      <Sheet visible={open === "sheet"} onClose={() => setOpen(null)}>
        {null}
      </Sheet>
      <FullScreenModal visible={open === "modal"} onClose={() => setOpen(null)}>
        {null}
      </FullScreenModal>
    </>
  );
}

const Provided = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const arrives = (seq: number) =>
  act(async () => {
    applyChatEvent(
      queryClient,
      {
        case: "messageCreated",
        value: create(chat.MessageCreatedSchema, { message: message(seq) }),
      },
      { myId: "me" },
      chatSync,
    );
  });
/** Past the moment a burst of arrivals is gathered in. */
const later = () => act(async () => void (await jest.advanceTimersByTimeAsync(1000)));
const go = (move: () => void) => act(async () => move());
const has = () => mockPresence.mock.lastCall?.[1];
const appIs = (state: "active" | "background") =>
  act(async () => {
    (AppState as { currentState: string }).currentState = state;
    for (const [, changed] of jest.mocked(AppState.addEventListener).mock.calls)
      (changed as (state: string) => void)(state);
  });

beforeEach(async () => {
  read.length = 0;
  (AppState as { currentState: string }).currentState = "active";
  jest.spyOn(AppState, "addEventListener");
  queryClient = testQueryClient();
  const conversation = create(chat.ConversationSchema, {
    id: "c1",
    kind: chat.ConversationKind.GROUP,
    name: "いつメン",
    members: ["me", "aoi"].map(person),
    memberCount: 2,
    lastSeq: 1n,
    viewer: { requestState: chat.RequestState.ACCEPTED },
  });
  const answers: Record<string, (request: { messageId?: string }) => unknown> = {
    getConversation: () => ({ conversation, presentUserIds: [], readCursors: [] }),
    listMessages: () => create(chat.ListMessagesResponseSchema, { messages: [message(1)] }),
    listFriends: () => ({ friends: [] }),
    getUnreadCounts: () => ({ states: [], conversations: [] }),
    markRead: ({ messageId }) => {
      read.push(messageId ?? "");
      return {};
    },
  };
  const service = new Proxy(
    {},
    { get: (_target, name) => async (request: object) => answers[String(name)]?.(request) ?? {} },
  );
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: { user: user("me") } },
  } as never);
  await renderApp({
    "chat/[id]/index": () => (
      <Provided>
        <ConversationScreen conversationId="c1" />
        <Layers />
      </Provided>
    ),
    "plans/[id]/index": page("a plan"),
  });
  await go(() => router.push("/chat/c1"));
});

/** The talk is read up to `seq`, the others see the person in it, and its notifications are silent. */
async function isRead(seq: number) {
  await waitFor(() => expect(read.at(-1)).toBe(`m${seq}`));
  expect(has()).toBe(true);
  expect(useLive.getState().readingIds).toEqual(["c1"]);
}
/** What comes now stays unread, nobody sees the person in the talk, and its notifications sound. */
async function isUnread(seq: number) {
  expect(has()).toBe(false);
  expect(useLive.getState().readingIds).toEqual([]);
  await arrives(seq);
  await later();
  expect(read.at(-1)).toBe(`m${seq - 1}`);
}

it.each([
  [
    "another page is over it",
    () => router.push("/plans/p1"),
    () => router.back(),
    () => expect(screen.getByText("a plan")).toBeTruthy(),
  ],
  ["something full screen is over it", () => layer("modal"), () => layer(null)],
])("reads nothing that arrives while %s", async (_, leave, comeBack, isThere = () => {}) => {
  await isRead(1);
  await arrives(2);
  await isRead(2);
  await go(leave);
  isThere();
  await isUnread(3);
  await go(comeBack);
  await isRead(3);
});

it("reads nothing that arrives while the app is in the background", async () => {
  await isRead(1);
  await appIs("background");
  await isUnread(2);
  await appIs("active");
  await isRead(2);
});

// A sheet leaves the talk in view: the person is still in it, as beside a dialog on the web.
it("reads what arrives while a sheet is over it", async () => {
  await isRead(1);
  await go(() => layer("sheet"));
  await arrives(2);
  await isRead(2);
});
