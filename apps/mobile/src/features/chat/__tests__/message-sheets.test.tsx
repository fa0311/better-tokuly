import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create, fromDate } from "@tokuly/api";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { ForwardSheet, ReactionsSheet, ReceiptsSheet } from "../message-sheets";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({ useMe: () => ({ user: { id: "me" } }) }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const me = { id: "me", handle: "me", displayName: "わたし" };
const aoi = { id: "aoi", handle: "aoi", displayName: "あおい" };
const ren = { id: "ren", handle: "ren", displayName: "れん" };
const accepted = { requestState: chat.RequestState.ACCEPTED };
const group = create(chat.ConversationSchema, {
  id: "g1",
  kind: chat.ConversationKind.GROUP,
  name: "放課後メンバー",
  members: [me, aoi].map(person),
  viewer: accepted,
});
const direct = create(chat.ConversationSchema, {
  id: "d1",
  kind: chat.ConversationKind.DIRECT,
  members: [me, aoi].map(person),
  viewer: accepted,
});
const message = create(chat.MessageSchema, {
  id: "m1",
  conversationId: "g1",
  kind: chat.MessageKind.TEXT,
  text: "あした何時？",
  sender: person(aoi),
  reactions: [
    { emoji: "❤️", count: 2 },
    { emoji: "😂", count: 1 },
  ],
});

/** The server; with `switchOnWrite`, the forward is answered after the person switched accounts. */
function server(options: { switchOnWrite?: boolean; refuse?: boolean } = {}) {
  let switched = false;
  const sent: string[] = [];
  const service = {
    listConversations: async () => ({ conversations: [group, direct], page: { nextCursor: "" } }),
    // Aoi has a conversation already; Ren is a friend nobody has written to yet.
    listFriends: async () => ({
      friends: [aoi, ren].map((user) => ({ user, reach: { messages: true, calls: true } })),
    }),
    openDirect: async (request: { userId: string }) => {
      sent.push(`open ${request.userId}`);
      return {
        conversation: create(chat.ConversationSchema, {
          id: `d-${request.userId}`,
          kind: chat.ConversationKind.DIRECT,
          members: [me, ren].map(person),
          viewer: accepted,
        }),
      };
    },
    forwardMessages: async (request: { messageIds: string[]; conversationIds: string[] }) => {
      sent.push(`forward ${request.messageIds.join()} to ${request.conversationIds.join()}`);
      if (options.switchOnWrite) switched = true;
      if (options.refuse) throw new Error("refused");
      return {
        messages: request.conversationIds.map((conversationId) =>
          create(chat.MessageSchema, { id: `copy-${conversationId}`, conversationId }),
        ),
      };
    },
    listReactions: async (request: { emoji: string }) => {
      sent.push(`reactions ${request.emoji || "all"}`);
      const all = [
        { user: person(aoi), emoji: "❤️" },
        { user: person(ren), emoji: "❤️" },
        { user: person(ren), emoji: "😂" },
      ];
      return {
        reactions: all.filter((row) => !request.emoji || row.emoji === request.emoji),
        page: { nextCursor: "" },
      };
    },
    listReadReceipts: async () => ({
      receipts: [{ user: aoi, readAt: fromDate(new Date(2026, 10, 3, 10, 5)) }],
      unreadMemberCount: 2,
    }),
  };
  const client = { service: () => service };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "me", api: client } as never);
  jest.mocked(isActive).mockImplementation(() => !switched);
  return sent;
}

async function show(children: ReactNode) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {children}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

afterEach(() => jest.clearAllMocks());

describe("forwarding a message", () => {
  it("copies it into the conversations picked, opening the one with a friend not written to yet", async () => {
    const sent = server();
    const onClose = jest.fn();
    await show(<ForwardSheet message={message} onClose={onClose} />);
    // Nothing goes until somewhere is picked.
    expect(await screen.findByTestId("forward-send")).toBeDisabled();
    await fireEvent.press(await screen.findByTestId("forward-to-g1"));
    // Aoi is offered once, as the conversation with her; Ren as a friend.
    expect(screen.queryByTestId("forward-to-friend-aoi")).toBeNull();
    await fireEvent.press(await screen.findByTestId("forward-to-friend-ren"));
    await fireEvent.press(screen.getByTestId("forward-send"));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(sent).toEqual(["open ren", "forward m1 to g1,d-ren"]);
    expect(said).toHaveBeenCalledWith("2件のトークに転送したよ！");
  });

  it("finds a conversation by a member's name", async () => {
    server();
    await show(<ForwardSheet message={message} onClose={jest.fn()} />);
    await screen.findByTestId("forward-to-g1");
    await fireEvent.changeText(screen.getByTestId("forward-search"), "れん");
    await waitFor(() => expect(screen.queryByTestId("forward-to-g1")).toBeNull());
    expect(await screen.findByTestId("forward-to-friend-ren")).toBeTruthy();
  });

  it("says why when the server refuses, and stays open", async () => {
    server({ refuse: true });
    const onClose = jest.fn();
    await show(<ForwardSheet message={message} onClose={onClose} />);
    await fireEvent.press(await screen.findByTestId("forward-to-d1"));
    await fireEvent.press(screen.getByTestId("forward-send"));
    await waitFor(() =>
      expect(said).toHaveBeenCalledWith("うまくいかなかったよ…もう一度ためしてね"),
    );
    expect(onClose).not.toHaveBeenCalled();
  });

  it("says nothing to the next account when the answer comes after a switch", async () => {
    const sent = server({ switchOnWrite: true });
    const onClose = jest.fn();
    await show(<ForwardSheet message={message} onClose={onClose} />);
    await fireEvent.press(await screen.findByTestId("forward-to-d1"));
    await fireEvent.press(screen.getByTestId("forward-send"));
    await waitFor(() => expect(sent).toEqual(["forward m1 to d1"]));
    await waitFor(() => expect(screen.getByTestId("forward-send")).not.toBeDisabled());
    expect(said).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("who read and who reacted", () => {
  it("lists the members who read a message, and how many have not", async () => {
    server();
    await show(<ReceiptsSheet message={message} onClose={jest.fn()} />);
    expect(await screen.findByText("既読 1人・未読 2人")).toBeTruthy();
    expect(await screen.findByTestId("person-aoi")).toBeTruthy();
  });

  it("lists who reacted, everyone or one emoji at a time", async () => {
    const sent = server();
    await show(<ReactionsSheet message={message} onClose={jest.fn()} />);
    expect(await screen.findByText("すべて 3")).toBeTruthy();
    await waitFor(() => expect(sent).toEqual(["reactions all"]));
    await fireEvent.press(screen.getByTestId("reactions-emoji-😂"));
    await waitFor(() => expect(sent).toEqual(["reactions all", "reactions 😂"]));
    await waitFor(() => expect(screen.queryByTestId("person-aoi")).toBeNull());
    expect(await screen.findByTestId("person-ren")).toBeTruthy();
  });
});
