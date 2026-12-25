import { QueryClient } from "@tanstack/query-core";
import { chat, create, fromDate, type MessageInitShape } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { account } from "../testing/person";
import type { ListPage } from "./conversation-cache";
import { applyChatEvent, type ChatSync } from "./events";
import { chatKeys } from "./keys";
import { MessagePager } from "./pager";
import {
  isUnread,
  markRead,
  NO_UNREAD,
  noting,
  opened,
  pushReadState,
  setMarkedUnread,
  type Unread,
  unreadIn,
  unreadOf,
  unreadQuery,
  unreadTotals,
} from "./unread";

/**
 * What is unread, whatever order answers and events come in. The server is a
 * promise the test settles, with the state it held when it was asked.
 */

const sync: ChatSync = {
  pager: new MessagePager(() => Promise.reject(new Error("offline"))),
  fetchConversation: () => Promise.resolve(),
  messagesExpired: () => {},
};

const conversation = (
  id: string,
  viewer: MessageInitShape<typeof chat.ViewerStateSchema> = {},
  lastSeq = 2n,
) =>
  create(chat.ConversationSchema, {
    id,
    kind: chat.ConversationKind.GROUP,
    lastSeq,
    lastActivityAt: fromDate(new Date(2026, 10, 3)),
    viewer: create(chat.ViewerStateSchema, {
      requestState: chat.RequestState.ACCEPTED,
      readSeq: 2n,
      version: 1n,
      ...(viewer as object),
    }),
  });

const state = (
  version: bigint,
  changed: Omit<MessageInitShape<typeof chat.ReadStateSchema>, "$typeName"> = {},
) =>
  create(chat.ReadStateSchema, {
    conversationId: "a",
    version,
    lastSeq: 2n,
    readSeq: 2n,
    requestState: chat.RequestState.ACCEPTED,
    ...changed,
  });

function holding(...conversations: chat.Conversation[]): QueryClient {
  const queryClient = new QueryClient();
  queryClient.setQueryData(chatKeys.list("inbox"), {
    pages: [{ conversations, nextCursor: "" } satisfies ListPage],
    pageParams: [""],
  });
  queryClient.setQueryData<Unread>(chatKeys.unread, {});
  return queryClient;
}

const held = (queryClient: QueryClient) => queryClient.getQueryData<Unread>(chatKeys.unread);
const badge = (queryClient: QueryClient, reading: string[] = []) =>
  unreadTotals(held(queryClient), reading).badge;

const message = (conversationId: string, seq: bigint, sender = "aoi") =>
  create(chat.MessageSchema, {
    id: `${conversationId}${seq}`,
    conversationId,
    seq,
    sender: account(sender),
    kind: chat.MessageKind.TEXT,
  });

const arrives = (queryClient: QueryClient, item: chat.Message) =>
  applyChatEvent(
    queryClient,
    { case: "messageCreated", value: create(chat.MessageCreatedSchema, { message: item }) },
    { myId: "me" },
    sync,
  );

/** A conversation service whose answers the test hands out, in the order it likes. */
function server() {
  const asked: { method: string; answer: (value: unknown) => void }[] = [];
  const ask = (method: string) => () =>
    new Promise((resolve) => asked.push({ method, answer: resolve }));
  const service = {
    getUnreadCounts: ask("getUnreadCounts"),
    markRead: ask("markRead"),
    setMarkedUnread: ask("setMarkedUnread"),
  };
  return { asked, client: () => service as never };
}

const settled = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("what is unread", () => {
  it("never counts a message being read on screen, when the server's answer has it before its event", async () => {
    // Two conversations side by side in the deck, both being read (#1994).
    const queryClient = holding(conversation("a"), conversation("b"));
    const reading = ["a", "b"];
    const seen: number[] = [];
    queryClient.getQueryCache().subscribe(() => seen.push(badge(queryClient, reading)));

    const { asked, client } = server();
    const query = queryClient.fetchQuery({ ...unreadQuery(queryClient, client), staleTime: 0 });
    await settled();
    // Answered once b's message is on the server, before its event is here…
    asked[0]?.answer({ states: [state(5n, { conversationId: "b", lastSeq: 3n, unreadCount: 1 })] });
    await query;
    // …then the event, which the answer has counted already.
    arrives(queryClient, message("b", 3n));

    expect(seen.length).toBeGreaterThan(0);
    expect(new Set(seen)).toEqual(new Set([0]));
    // Off the screen it is one unread message, not two.
    expect(badge(queryClient)).toBe(1);
  });

  it("does not let an answer made before a message take the message back", async () => {
    const queryClient = holding(conversation("a"), conversation("b"));
    const { asked, client } = server();
    const query = queryClient.fetchQuery({ ...unreadQuery(queryClient, client), staleTime: 0 });
    await settled();
    arrives(queryClient, message("a", 3n));
    asked[0]?.answer({ states: [] });
    await query;
    expect(badge(queryClient)).toBe(1);
  });

  it("does not let an older answer about one conversation undo what was read since", async () => {
    const queryClient = holding(conversation("a"));
    arrives(queryClient, message("a", 3n));
    const { asked, client } = server();
    const first = markRead(queryClient, client, "a", "a3");
    arrives(queryClient, message("a", 4n));
    const second = markRead(queryClient, client, "a", "a4");
    await settled();
    asked[1]?.answer({ state: state(9n, { lastSeq: 4n, readSeq: 4n }) });
    await second;
    expect(badge(queryClient)).toBe(0);
    // The first one's answer comes last, and still counts the fourth message.
    asked[0]?.answer({ state: state(8n, { lastSeq: 4n, readSeq: 3n, unreadCount: 1 }) });
    await first;
    expect(badge(queryClient)).toBe(0);
    // A list read before either is as old.
    await noting(
      queryClient,
      async () => conversation("a", { unreadCount: 1, version: 7n }, 3n),
      (row) => ({ conversations: [row] }),
    );
    expect(badge(queryClient)).toBe(0);
  });

  it("counts a message that came after the position an answer was read to", async () => {
    const queryClient = holding(conversation("a"));
    arrives(queryClient, message("a", 3n));
    const { asked, client } = server();
    const reading = markRead(queryClient, client, "a", "a3");
    await settled();
    arrives(queryClient, message("a", 4n));
    asked[0]?.answer({ state: state(8n, { lastSeq: 3n, readSeq: 3n }) });
    await reading;
    expect(unreadIn(held(queryClient), "a")).toMatchObject({ readSeq: 3n, count: 1 });
  });

  it("takes out a message that was unsent before it was read", () => {
    const queryClient = holding(conversation("a"));
    arrives(queryClient, message("a", 3n));
    applyChatEvent(
      queryClient,
      {
        case: "messageUpdated",
        value: create(chat.MessageUpdatedSchema, {
          message: { ...message("a", 3n), deleted: true },
          reason: chat.MessageUpdateReason.DELETED,
        }),
      },
      { myId: "me" },
      sync,
    );
    expect(badge(queryClient)).toBe(0);
  });

  it("does not bring back the messages of a conversation that was left", () => {
    const queryClient = holding(conversation("a"));
    pushReadState(queryClient, state(4n, { lastSeq: 3n, unreadCount: 1 }));
    expect(badge(queryClient)).toBe(1);
    applyChatEvent(
      queryClient,
      {
        case: "conversationRemoved",
        value: create(chat.ConversationRemovedSchema, { conversationId: "a" }),
      },
      { myId: "me" },
      sync,
    );
    pushReadState(queryClient, state(3n, { lastSeq: 3n, unreadCount: 1 }));
    expect(unreadTotals(held(queryClient), [])).toEqual(NO_UNREAD);
  });

  it("puts each conversation where its list is", () => {
    const queryClient = holding();
    const one = { lastSeq: 3n, unreadCount: 2 };
    pushReadState(queryClient, state(1n, { ...one, conversationId: "inbox" }));
    pushReadState(queryClient, state(1n, { ...one, conversationId: "muted", muted: true }));
    pushReadState(queryClient, state(1n, { ...one, conversationId: "archived", archived: true }));
    pushReadState(
      queryClient,
      state(1n, {
        ...one,
        conversationId: "pending",
        requestState: chat.RequestState.PENDING,
      }),
    );
    pushReadState(queryClient, state(1n, { ...one, conversationId: "hidden", hidden: true }));
    expect(unreadTotals(held(queryClient), [])).toEqual({
      badge: 2,
      unreadConversations: 2,
      pendingRequests: 1,
      archivedUnread: 2,
    });
  });
});

describe("a conversation's row", () => {
  it("goes by what it was sent with only until the read states are loaded", () => {
    const row = conversation("a", { unreadCount: 2, unreadMentionCount: 1 });
    expect(unreadOf(undefined, row)).toMatchObject({ count: 2, mentions: 1, readSeq: 2n });
    expect(unreadOf(undefined, row, true)).toMatchObject({ count: 0, mentions: 0 });
    expect(unreadOf({}, row)).toMatchObject({ count: 0, mentions: 0, readSeq: 2n });
  });
});

describe("a conversation marked as unread", () => {
  it("counts once, also while it is on screen, and no more than what is new in it", async () => {
    const queryClient = holding(conversation("a"));
    const { asked, client } = server();
    const marking = setMarkedUnread(queryClient, client, "a", true);
    await settled();
    asked[0]?.answer({ state: state(3n, { markedUnread: true }) });
    await marking;
    expect(isUnread(unreadOf(held(queryClient), conversation("a"), true))).toBe(true);
    expect(badge(queryClient)).toBe(1);
    expect(badge(queryClient, ["a"])).toBe(1);
    arrives(queryClient, message("a", 3n));
    expect(badge(queryClient)).toBe(1);
    arrives(queryClient, message("a", 4n));
    expect(badge(queryClient)).toBe(2);
    // The viewer's own message has read it all.
    arrives(queryClient, message("a", 5n, "me"));
    expect(badge(queryClient)).toBe(0);
  });

  it("keeps the last of two changes, however their answers come back", async () => {
    const queryClient = holding(conversation("a"));
    const { asked, client } = server();
    const marking = setMarkedUnread(queryClient, client, "a", true);
    const unmarking = setMarkedUnread(queryClient, client, "a", false);
    await settled();
    asked[1]?.answer({ state: state(4n) });
    asked[0]?.answer({ state: state(3n, { markedUnread: true }) });
    await Promise.all([marking, unmarking]);
    expect(badge(queryClient)).toBe(0);
  });

  it("is taken off by opening it, and nothing is sent when there is no mark", () => {
    const queryClient = holding(conversation("a"));
    const send = vi.fn(async () => ({ state: state(4n) }));
    const client = () => ({ setMarkedUnread: send }) as never;
    opened(queryClient, client, "a");
    expect(send).not.toHaveBeenCalled();
    pushReadState(queryClient, state(3n, { markedUnread: true }));
    opened(queryClient, client, "a");
    expect(send).toHaveBeenCalledWith({ conversationId: "a", markedUnread: false });
  });
});
