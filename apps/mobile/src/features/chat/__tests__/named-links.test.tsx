import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, common, create, engagement, fromDate } from "@tokuly/api";
import type { ReactElement } from "react";
import { api } from "#/lib/api";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { ConversationRow } from "../conversation-row";
import { MessageBubble } from "../message-bubble";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/lib/config", () => ({
  ...jest.requireActual("#/lib/config"),
  SERVER_URL: "https://tokuly.test",
  WEB_URL: "https://tokuly.test",
}));

const NOTE = "https://tokuly.test/notes/n1";
const PAGE = "https://tokuly.test/settings";

/** The server; `hold` keeps what a link names from arriving, `fail` has it not read. */
function serve({ hold = false, fail = false } = {}) {
  const asked = jest.fn();
  jest.mocked(api).mockReturnValue({
    service: () => ({
      resolveLinks: async ({ urls }: { urls: string[] }) => {
        asked(urls);
        if (hold) await new Promise(() => {});
        if (fail) throw new Error("unreachable");
        return {
          targets: urls.map((url) => ({
            url,
            state: engagement.SubjectState.UNSPECIFIED,
            subject:
              url === NOTE
                ? {
                    subject: { type: common.SubjectType.NOTE, id: "n1" },
                    available: true,
                    title: "はじめてのノート",
                    imageUrl: "",
                    path: "/notes/n1",
                  }
                : undefined,
          })),
        };
      },
    }),
  } as never);
  return asked;
}

const yui = person({ id: "yui", handle: "yui", displayName: "ゆい" });
const messageOf = (text: string, replyTo?: { text: string }) =>
  create(chat.MessageSchema, {
    id: "m1",
    conversationId: "c1",
    kind: chat.MessageKind.TEXT,
    text,
    sender: yui,
    replyTo: replyTo && { messageId: "m0", kind: chat.MessageKind.TEXT, sender: yui, ...replyTo },
  });

const show = (ui: ReactElement) =>
  render(<QueryClientProvider client={testQueryClient()}>{ui}</QueryClientProvider>);

const row = (text: string, kind = chat.ConversationKind.DIRECT) =>
  show(
    <ConversationRow
      conversation={create(chat.ConversationSchema, {
        id: "c1",
        kind,
        members: [yui],
        lastMessage: messageOf(text),
      })}
      accountId="me"
      onStep={() => {}}
      onLongPress={() => {}}
    />,
  );

const onMenu = jest.fn(() => ({ id: "m", actions: [] }));
const bubble = (
  message: chat.Message,
  {
    last = true,
    readers = 0,
    myId = "me",
  }: { last?: boolean; readers?: number; myId?: string } = {},
) =>
  show(
    <MessageBubble
      message={message}
      myId={myId}
      first
      last={last}
      group={false}
      readers={readers}
      menu={onMenu}
      onJump={() => {}}
      onReact={() => {}}
      onUnsent={() => {}}
    />,
  );

test("the chat list names what a link leads to, never its address", async () => {
  serve();
  await row(`みて ${NOTE}`);
  expect(screen.queryByText(/tokuly\.test/)).toBeNull();
  expect(await screen.findByText("みて 📝 ノート: はじめてのノート")).toBeOnTheScreen();
});

test("a link that could not be read is a link in the list, not an address", async () => {
  const asked = serve({ fail: true });
  await row(`みて ${NOTE}`);
  await waitFor(() => expect(asked).toHaveBeenCalled());
  expect(await screen.findByText("みて 🔗 リンク")).toBeOnTheScreen();
  expect(screen.queryByText(/tokuly\.test/)).toBeNull();
});

test("a pinned message has its pin, also between two of the same person", async () => {
  serve();
  const pinned = { ...messageOf("集合は5時"), pinned: true };
  const view = await bubble(pinned);
  expect(screen.getByLabelText("ピン留め中")).toBeOnTheScreen();
  await view.unmount();
  await bubble(pinned, { last: false });
  expect(screen.getByLabelText("ピン留め中")).toBeOnTheScreen();
});

test("read and edited stand beside the very message, also between two of the same person", async () => {
  serve();
  const edited = { ...messageOf("集合は5時"), editedAt: fromDate(new Date(1)) };
  const view = await bubble(edited, { last: false, readers: 1, myId: "yui" });
  expect(screen.getByTestId("read-mark")).toHaveTextContent("既読");
  expect(screen.getByText("編集済み")).toBeOnTheScreen();
  await view.unmount();
  // Nobody has read it: its place is kept, and is nothing to a screen reader.
  await bubble(edited, { last: false, myId: "yui" });
  expect(screen.queryByTestId("read-mark")).toBeNull();
  expect(screen.getByText("既読", { includeHiddenElements: true })).toBeTruthy();
  expect(screen.queryByText("既読")).toBeNull();
});

test("a secret talk asks nothing about a link", async () => {
  const asked = serve();
  await row(NOTE, chat.ConversationKind.SECRET);
  expect(asked).not.toHaveBeenCalled();
});

test("the quote above a reply names it too", async () => {
  serve();
  await bubble(messageOf("いいね", { text: NOTE }));
  expect(await screen.findByText("📝 ノート: はじめてのノート")).toBeOnTheScreen();
});

test("a message that is only a link is its card, whose room is kept while it is read", async () => {
  serve({ hold: true });
  await bubble(messageOf(NOTE));
  expect(screen.getByTestId("link-card-pending")).toBeOnTheScreen();
  expect(screen.queryByText(NOTE)).toBeNull();
});

test("and the card alone once it is there", async () => {
  serve();
  await bubble(messageOf(NOTE));
  const card = await screen.findByTestId("link-card");
  expect(screen.queryByText(NOTE)).toBeNull();
  // It covers the message, whose menu it opens.
  await fireEvent(card, "longPress");
  expect(onMenu).toHaveBeenCalled();
});

test("a link that names nothing is a page of the app", async () => {
  serve();
  await bubble(messageOf(PAGE));
  expect(await screen.findByTestId("own-page-card")).toBeOnTheScreen();
  expect(screen.queryByTestId("link-card")).toBeNull();
});
