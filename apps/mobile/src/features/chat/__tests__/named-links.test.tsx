import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { chat, common, create, engagement } from "@tokuly/api";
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

/** The server; `hold` keeps what a link names from arriving. */
function serve({ hold = false } = {}) {
  const asked = jest.fn();
  jest.mocked(api).mockReturnValue({
    service: () => ({
      resolveLinks: async ({ urls }: { urls: string[] }) => {
        asked(urls);
        if (hold) await new Promise(() => {});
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
      onLongPress={() => {}}
    />,
  );

const onMenu = jest.fn(() => ({ id: "m", actions: [] }));
const bubble = (message: chat.Message) =>
  show(
    <MessageBubble
      message={message}
      myId="me"
      first
      last
      group={false}
      menu={onMenu}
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
