import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { chat, create } from "@tokuly/api";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { postedCard } from "@tokuly/core/miniapps";
import { router } from "expo-router";
import type { ReactElement } from "react";
import { StyleSheet } from "react-native";
import { api } from "#/lib/api";
import { WEB_URL } from "#/lib/config";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { ConversationRow } from "../conversation-row";
import { MessageBubble } from "../message-bubble";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const APP_ID = "0193b7a2-1c2d-7e3f-8a9b-0c1d2e3f4a5b";
const LINK = `${WEB_URL}/miniapps/${APP_ID}`;
const LONG_NAME = "みんなでつかえるとっても便利な日程調整アプリ";
const WAIT = { timeout: 5000 };

/** The server, at the edge: the mini app as it opens, or not at all, once `asked` lets it answer. */
function serve(openable: boolean, asked?: Promise<void>) {
  const service = {
    getMiniApp: async () => {
      await asked;
      if (!openable) throw new ConnectError("gone", Code.NotFound);
      return {
        miniApp: create(dev.MiniAppSchema, {
          appId: APP_ID,
          name: LONG_NAME,
          origin: "https://apps.example",
        }),
        grantedScopes: [],
      };
    },
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
}

function messageOf(text: string) {
  return create(chat.MessageSchema, {
    id: "m1",
    conversationId: "c1",
    kind: chat.MessageKind.TEXT,
    text,
    sender: person({ id: "yui", handle: "yui", displayName: "ゆい" }),
  });
}

async function renderWithQueries(ui: ReactElement) {
  await render(
    <QueryClientProvider
      client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      {ui}
    </QueryClientProvider>,
  );
}

async function show(text: string, card?: object) {
  const message = { ...messageOf(text), ...card };
  await renderWithQueries(
    <MessageBubble
      message={message}
      myId="me"
      first
      last
      group={false}
      readers={0}
      menu={() => ({ id: "m", actions: [] })}
      onJump={() => {}}
      onReact={() => {}}
      onUnsent={() => {}}
    />,
  );
}

/** The conversation's row in the list, its last message `text`. */
async function listRow(text: string) {
  const conversation = create(chat.ConversationSchema, {
    id: "c1",
    kind: chat.ConversationKind.DIRECT,
    members: [person({ id: "yui", handle: "yui", displayName: "ゆい" })],
    lastMessage: messageOf(text),
  });
  await renderWithQueries(
    <ConversationRow conversation={conversation} accountId="me" onLongPress={() => {}} />,
  );
}

describe("a message that sends a mini app", () => {
  it("is its card alone, without the address above it, and the name wraps", async () => {
    serve(true);
    await show(LINK);
    await waitFor(() => expect(screen.getByText(LONG_NAME)).toBeTruthy(), WAIT);
    expect(screen.queryByText(LINK)).toBeNull();
    expect(screen.getByText(LONG_NAME).props.numberOfLines).toBe(2);
  });

  it("is the card of its address, in the same room, when it cannot be opened", async () => {
    // Rendering waits for what is ready: an answer that is there at once may be on screen before the room is measured.
    const asked = Promise.withResolvers<void>();
    serve(false, asked.promise);
    await show(LINK);
    const room = StyleSheet.flatten(screen.getByTestId("link-card-pending").props.style).height;
    asked.resolve();
    const card = await screen.findByTestId("own-page-card", {}, WAIT);
    expect(StyleSheet.flatten(card.props.style).height).toBe(room);
    expect(screen.getByText(`/miniapps/${APP_ID}`)).toBeTruthy();
    await fireEvent.press(card);
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/miniapps/[id]",
      params: { id: APP_ID, c: "c1" },
    });
  });

  it("keeps the words of a message that says more than the link, with the card under them", async () => {
    serve(true);
    await show(`みんなで決めよ！\n${LINK}`);
    await waitFor(() => expect(screen.getByText(LONG_NAME)).toBeTruthy(), WAIT);
    expect(screen.getByText(/みんなで決めよ！/)).toBeTruthy();
  });
});

describe("a card a mini app shared", () => {
  const card = {
    miniAppCard: postedCard(
      {
        title: "カラオケ",
        text: "3/3（水）",
        path: "/",
        buttons: [
          { label: "行ける", path: "/?d=1&a=2" },
          { label: "行けない", path: "/?d=1&a=0" },
        ],
      },
      APP_ID,
    ),
  };
  const words = `カラオケ\n3/3（水）\n${LINK}`;
  const HIDDEN = { includeHiddenElements: true };
  const room = () => screen.getByTestId("mini-app-posted-card-buttons", HIDDEN);

  it("has its words and the room of its buttons at once, and each opens its page in the conversation", async () => {
    const asked = Promise.withResolvers<void>();
    serve(true, asked.promise);
    await show(words, card);
    // In place of the message's words, which say the same with the link.
    expect(screen.getByText("カラオケ")).toBeTruthy();
    expect(screen.queryByText(words)).toBeNull();
    expect(within(room()).getAllByRole("button", HIDDEN)).toHaveLength(2);
    expect(screen.queryByText("行ける", { includeHiddenElements: false })).toBeNull();
    expect(room().props.pointerEvents).toBe("none");
    asked.resolve();
    expect(await screen.findByText(LONG_NAME, {}, WAIT)).toBeTruthy();
    const opened = (p?: string) => ({
      pathname: "/miniapps/[id]",
      params: { id: APP_ID, ...(p ? { p } : {}), c: "c1" },
    });
    await fireEvent.press(screen.getByText("行ける"));
    expect(router.push).toHaveBeenLastCalledWith(opened("/?d=1&a=2"));
    await fireEvent.press(screen.getByText("カラオケ"));
    expect(router.push).toHaveBeenLastCalledWith(opened());
  });

  it("keeps its words, and says so in the buttons' place, where the mini app cannot be opened", async () => {
    serve(false);
    await show(words, card);
    expect(await screen.findByText("このミニアプリは開けないよ", {}, WAIT)).toBeTruthy();
    expect(screen.getByText("カラオケ")).toBeTruthy();
    expect(screen.queryByText("行ける", { includeHiddenElements: false })).toBeNull();
    expect(within(room()).getAllByRole("button", HIDDEN)).toHaveLength(2);
  });
});

describe("the list's preview of a message that sends a mini app", () => {
  it("names the app instead of showing its address", async () => {
    serve(true);
    await listRow(LINK);
    await waitFor(() => expect(screen.getByText(`✨ ミニアプリ: ${LONG_NAME}`)).toBeTruthy(), WAIT);
    expect(screen.queryByText(LINK)).toBeNull();
  });

  it("keeps the address of an app that cannot be opened, like the bubble", async () => {
    serve(false);
    await listRow(LINK);
    await waitFor(() => expect(screen.getByText(LINK)).toBeTruthy(), WAIT);
  });

  it("leaves another server's link as it is", async () => {
    serve(true);
    const elsewhere = `https://elsewhere.example/miniapps/${APP_ID}`;
    await listRow(elsewhere);
    expect(screen.getByText(elsewhere)).toBeTruthy();
  });
});
