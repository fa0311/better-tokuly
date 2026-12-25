import type { DescMessage, MessageShape } from "@bufbuild/protobuf";
import { QueryClient } from "@tanstack/query-core";
import { chat, create, fromDate, type MessageInitShape } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { journal } from "../query";
import { account } from "../testing/person";
import {
  findInLists,
  type ListData,
  type ListPage,
  putAnswer,
  readConversation,
} from "./conversation-cache";
import { applyChatEvent, type ChatSync, resynchronize } from "./events";
import { chatKeys } from "./keys";
import { MessagePager } from "./pager";
import type { Timeline } from "./timeline";
import { NO_UNREAD, pushConversationState, type Unread, unreadIn, unreadTotals } from "./unread";

const ME = "me";

function make<Schema extends DescMessage>(
  schema: Schema,
  base: MessageInitShape<Schema>,
  extra?: MessageInitShape<Schema>,
): MessageShape<Schema> {
  return create(schema, { ...(base as object), ...(extra as object) } as MessageInitShape<Schema>);
}

/** Nothing is fetched: the cases hold everything they need. */
const sync: ChatSync = {
  pager: new MessagePager(() => Promise.reject(new Error("offline"))),
  fetchConversation: () => Promise.resolve(),
  messagesExpired: () => {},
};
const user = (id: string) => ({ id, handle: id, displayName: id });

function conversation(
  id: string,
  viewer: MessageInitShape<typeof chat.ViewerStateSchema> = {},
  extra: MessageInitShape<typeof chat.ConversationSchema> = {},
): chat.Conversation {
  return make(
    chat.ConversationSchema,
    {
      id,
      kind: chat.ConversationKind.DIRECT,
      members: [account(ME), account("aoi")],
      lastSeq: 2n,
      lastActivityAt: fromDate(new Date(2026, 10, 3, 10)),
      viewer: make(
        chat.ViewerStateSchema,
        { requestState: chat.RequestState.ACCEPTED, readSeq: 2n },
        viewer,
      ),
    },
    extra,
  );
}

function message(
  seq: number,
  sender: string,
  extra: MessageInitShape<typeof chat.MessageSchema> = {},
): chat.Message {
  return make(
    chat.MessageSchema,
    {
      id: `m${seq}`,
      conversationId: "c1",
      seq: BigInt(seq),
      sender: account(sender),
      kind: chat.MessageKind.TEXT,
      text: `text ${seq}`,
      createdAt: fromDate(new Date(2026, 10, 3, 10, seq)),
    },
    extra,
  );
}

/** A client holding an inbox with the given conversations and a timeline of "c1" at the live end. */
function client(conversations: chat.Conversation[]): QueryClient {
  const queryClient = new QueryClient();
  queryClient.setQueryData(chatKeys.list("inbox"), {
    pages: [{ conversations, nextCursor: "" } satisfies ListPage],
    pageParams: [""],
  });
  queryClient.setQueryData<Unread>(chatKeys.unread, {});
  for (const item of conversations) pushConversationState(queryClient, item);
  queryClient.setQueryData<Timeline>(chatKeys.timeline("c1"), {
    messages: [message(1, "aoi"), message(2, ME)],
    olderCursor: "",
    hasOlder: false,
    newerCursor: "",
    hasNewer: false,
  });
  return queryClient;
}

const created = (item: chat.Message): chat.ChatEvent["event"] => ({
  case: "messageCreated",
  value: create(chat.MessageCreatedSchema, { message: item }),
});
const context = { myId: ME };
const held = (queryClient: QueryClient) => queryClient.getQueryData<Unread>(chatKeys.unread);
const totalsOf = (queryClient: QueryClient, readingIds: string[] = []) =>
  unreadTotals(held(queryClient), readingIds);
const unreadOf = (queryClient: QueryClient, id = "c1") => unreadIn(held(queryClient), id);
const timelineOf = (queryClient: QueryClient) =>
  queryClient
    .getQueryData<Timeline>(chatKeys.timeline("c1"))
    ?.messages.map((item) => Number(item.seq));

describe("chat events", () => {
  it("adds a message from someone else to the conversation, its preview and the unread counts", () => {
    const queryClient = client([conversation("c1")]);
    applyChatEvent(queryClient, created(message(3, "aoi", { text: "おはよ" })), context, sync);

    expect(timelineOf(queryClient)).toEqual([1, 2, 3]);
    const row = readConversation(queryClient, "c1");
    expect(row?.lastMessage?.text).toBe("おはよ");
    expect(row?.lastSeq).toBe(3n);
    expect(unreadOf(queryClient)?.count).toBe(1);
    expect(totalsOf(queryClient)).toMatchObject({ badge: 1, unreadConversations: 1 });

    // A second one: one more message, still one conversation with unread messages.
    applyChatEvent(queryClient, created(message(4, "aoi")), context, sync);
    expect(totalsOf(queryClient)).toMatchObject({ badge: 2, unreadConversations: 1 });
  });

  it("does not count a message twice when it is announced twice", () => {
    const queryClient = client([conversation("c1")]);
    applyChatEvent(queryClient, created(message(3, "aoi")), context, sync);
    applyChatEvent(queryClient, created(message(3, "aoi")), context, sync);
    expect(timelineOf(queryClient)).toEqual([1, 2, 3]);
    expect(totalsOf(queryClient).badge).toBe(1);
  });

  it("counts nothing as unread in the conversations being read, side by side too", () => {
    const queryClient = client([conversation("c1"), conversation("c2")]);
    applyChatEvent(
      queryClient,
      created(message(3, "aoi", { conversationId: "c2" })),
      context,
      sync,
    );
    applyChatEvent(queryClient, created(message(3, "aoi")), context, sync);
    expect(timelineOf(queryClient)).toEqual([1, 2, 3]);
    expect(totalsOf(queryClient, ["c1"]).badge).toBe(1);
    expect(totalsOf(queryClient, ["c1", "c2"])).toEqual(NO_UNREAD);
    expect(unreadIn(held(queryClient), "c1", true)?.count).toBe(0);
  });

  it("keeps a muted conversation out of the badge but still counts its unread messages", () => {
    const queryClient = client([conversation("c1", { muted: true })]);
    applyChatEvent(queryClient, created(message(3, "aoi")), context, sync);
    expect(unreadOf(queryClient)?.count).toBe(1);
    expect(totalsOf(queryClient)).toMatchObject({ badge: 0, unreadConversations: 1 });
  });

  it("notes a mention of the viewer", () => {
    const queryClient = client([conversation("c1")]);
    applyChatEvent(
      queryClient,
      created(message(3, "aoi", { mentions: [{ handle: ME, user: account(ME) }] })),
      context,
      sync,
    );
    expect(unreadOf(queryClient)?.mentions).toBe(1);
  });

  it("treats the viewer's own message (sent from another device) as read, not unread", () => {
    const queryClient = client([conversation("c1", { unreadCount: 2, markedUnread: true })]);
    applyChatEvent(queryClient, created(message(3, ME)), context, sync);
    expect(unreadOf(queryClient)).toEqual({ readSeq: 3n, count: 0, mentions: 0, marked: false });
    expect(totalsOf(queryClient)).toEqual(NO_UNREAD);
  });

  it("does not count system notices as unread", () => {
    const queryClient = client([conversation("c1")]);
    applyChatEvent(
      queryClient,
      created(message(3, "aoi", { kind: chat.MessageKind.SYSTEM, sender: undefined })),
      context,
      sync,
    );
    expect(unreadOf(queryClient)?.count).toBe(0);
  });

  it("replaces an edited or deleted message, also in the list preview", () => {
    const queryClient = client([conversation("c1", {}, { lastMessage: message(2, ME) })]);
    const event: chat.ChatEvent["event"] = {
      case: "messageUpdated",
      value: create(chat.MessageUpdatedSchema, {
        message: message(2, ME, { text: "", deleted: true }),
        reason: chat.MessageUpdateReason.DELETED,
      }),
    };
    applyChatEvent(queryClient, event, context, sync);
    expect(queryClient.getQueryData<Timeline>(chatKeys.timeline("c1"))?.messages[1]?.deleted).toBe(
      true,
    );
    expect(readConversation(queryClient, "c1")?.lastMessage?.deleted).toBe(true);
  });

  it("tracks reactions, telling the viewer's own apart", () => {
    const queryClient = client([conversation("c1")]);
    const change = (userId: string, added: boolean, count: number): chat.ChatEvent["event"] => ({
      case: "reactionChanged",
      value: create(chat.ReactionChangedSchema, {
        conversationId: "c1",
        messageId: "m1",
        emoji: "❤️",
        userId,
        added,
        count,
      }),
    });
    applyChatEvent(queryClient, change("aoi", true, 1), context, sync);
    applyChatEvent(queryClient, change(ME, true, 2), context, sync);
    const reactions = () =>
      queryClient
        .getQueryData<Timeline>(chatKeys.timeline("c1"))
        ?.messages[0]?.reactions.map((reaction) => [reaction.count, reaction.reactedByMe]);
    expect(reactions()).toEqual([[2, true]]);
    applyChatEvent(queryClient, change("aoi", false, 1), context, sync);
    expect(reactions()).toEqual([[1, true]]);
  });

  it("follows the read state another device changed", () => {
    const queryClient = client([
      conversation("c1", { unreadCount: 2, readSeq: 2n, version: 1n }, { lastSeq: 4n }),
    ]);
    const state = (
      version: bigint,
      changed: MessageInitShape<typeof chat.ReadStateSchema>,
    ): chat.ChatEvent["event"] => ({
      case: "readState",
      value: create(chat.ReadStateChangedSchema, {
        state: make(
          chat.ReadStateSchema,
          {
            conversationId: "c1",
            version,
            lastSeq: 4n,
            readSeq: 4n,
            requestState: chat.RequestState.ACCEPTED,
          },
          changed,
        ),
      }),
    });
    // Someone else's cursor is live state of the app: the cache is not touched.
    const receipt = create(chat.ReadReceiptChangedSchema, {
      conversationId: "c1",
      userId: "aoi",
      readSeq: 4n,
    });
    applyChatEvent(queryClient, { case: "readReceipt", value: receipt }, context, sync);
    expect(totalsOf(queryClient).badge).toBe(2);

    applyChatEvent(queryClient, state(2n, {}), context, sync);
    expect(unreadOf(queryClient)).toMatchObject({ count: 0, readSeq: 4n });
    applyChatEvent(queryClient, state(3n, { markedUnread: true }), context, sync);
    expect(totalsOf(queryClient)).toMatchObject({ badge: 1, unreadConversations: 1 });
    // The first change told of again, late.
    applyChatEvent(queryClient, state(2n, {}), context, sync);
    expect(unreadOf(queryClient)?.marked).toBe(true);
  });

  it("keeps the viewer's own state when only the shared part of a conversation changed", () => {
    const queryClient = client([
      conversation(
        "c1",
        { unreadCount: 3, pinned: true },
        { kind: chat.ConversationKind.GROUP, name: "old", lastMessage: message(2, ME) },
      ),
    ]);
    const renamed = create(chat.ConversationSchema, {
      id: "c1",
      kind: chat.ConversationKind.GROUP,
      name: "new",
      lastSeq: 2n,
      lastActivityAt: fromDate(new Date(2026, 10, 3, 10)),
    });
    applyChatEvent(
      queryClient,
      {
        case: "conversationUpdated",
        value: create(chat.ConversationUpdatedSchema, { conversation: renamed }),
      },
      context,
      sync,
    );
    const kept = readConversation(queryClient, "c1");
    expect(kept?.name).toBe("new");
    expect(kept?.viewer).toMatchObject({ unreadCount: 3, pinned: true });
    expect(kept?.lastMessage?.id).toBe("m2");
  });

  it("forgets a conversation that left the viewer's lists", () => {
    const queryClient = client([conversation("c1"), conversation("c2")]);
    applyChatEvent(
      queryClient,
      {
        case: "conversationRemoved",
        value: create(chat.ConversationRemovedSchema, {
          conversationId: "c1",
          reason: chat.ConversationRemovalReason.LEFT,
        }),
      },
      context,
      sync,
    );
    expect(readConversation(queryClient, "c1")).toBeUndefined();
    expect(readConversation(queryClient, "c2")).toBeDefined();
    expect(queryClient.getQueryData(chatKeys.timeline("c1"))).toBeUndefined();
  });

  it("marks the conversation of a call that is ringing, and clears it once the call ended", () => {
    const queryClient = client([conversation("c1")]);
    const call = (state: chat.CallState): chat.ChatEvent["event"] => ({
      case: "call",
      value: create(chat.CallChangedSchema, {
        call: { id: "call1", conversationId: "c1", state, startedBy: user("aoi") },
      }),
    });
    applyChatEvent(queryClient, call(chat.CallState.RINGING), context, sync);
    expect(readConversation(queryClient, "c1")?.activeCallId).toBe("call1");
    applyChatEvent(queryClient, call(chat.CallState.ENDED), context, sync);
    expect(readConversation(queryClient, "c1")?.activeCallId).toBe("");
  });
});

// ───────────────────────────── Reads made before a change ─────────────────────────────

/**
 * The inbox read again (a Welcome) through the journal, answered by the test:
 * `answer` hands out what the server said when the read was made.
 */
function readingInbox(queryClient: QueryClient) {
  let answer: (conversations: chat.Conversation[]) => void = () => {};
  const read = queryClient.fetchInfiniteQuery({
    queryKey: chatKeys.list("inbox"),
    queryFn: () =>
      new Promise<ListPage>((resolve) => {
        answer = (conversations) => resolve({ conversations, nextCursor: "" });
      }),
    persister: journal,
    initialPageParam: "",
    getNextPageParam: () => undefined,
    staleTime: 0,
  });
  return {
    answer: async (conversations: chat.Conversation[]) => {
      await Promise.resolve();
      answer(conversations);
      await read;
    },
  };
}

const removed = (conversationId: string): chat.ChatEvent["event"] => ({
  case: "conversationRemoved",
  value: create(chat.ConversationRemovedSchema, {
    conversationId,
    reason: chat.ConversationRemovalReason.REMOVED,
  }),
});
const inbox = (queryClient: QueryClient) =>
  queryClient
    .getQueryData<ListData>(chatKeys.list("inbox"))
    ?.pages.flatMap((page) => page.conversations.map((item) => item.id));

describe("a read made before a change", () => {
  it("does not bring back a conversation the viewer was removed from", async () => {
    const queryClient = client([conversation("c1"), conversation("c2")]);
    const reading = readingInbox(queryClient);
    applyChatEvent(queryClient, removed("c1"), context, sync);
    expect(inbox(queryClient)).toEqual(["c2"]);
    // The list was read before the removal.
    await reading.answer([conversation("c1"), conversation("c2")]);
    expect(inbox(queryClient)).toEqual(["c2"]);
  });

  it("does not bring back a conversation hidden on another device", async () => {
    const queryClient = client([conversation("c1"), conversation("c2")]);
    const reading = readingInbox(queryClient);
    applyChatEvent(
      queryClient,
      {
        case: "conversationUpdated",
        value: create(chat.ConversationUpdatedSchema, {
          conversation: conversation("c1", { hidden: true }),
        }),
      },
      context,
      sync,
    );
    await reading.answer([conversation("c1"), conversation("c2")]);
    expect(inbox(queryClient)).toEqual(["c2"]);
  });

  it("does not put back a conversation fetched on its own before it was left", async () => {
    const queryClient = client([conversation("c1"), conversation("c2")]);
    let answer: (conversation: chat.Conversation) => void = () => {};
    const fetching = putAnswer(queryClient, "c1", async () => ({
      conversation: await new Promise<chat.Conversation>((resolve) => (answer = resolve)),
    }));
    applyChatEvent(queryClient, removed("c1"), context, sync);
    answer(conversation("c1"));
    await fetching;
    expect(inbox(queryClient)).toEqual(["c2"]);
    expect(findInLists(queryClient, "c1")).toBeUndefined();
  });

  it("keeps a row's preview and unread count from a message pushed while the list was read", async () => {
    const queryClient = client([conversation("c1")]);
    const reading = readingInbox(queryClient);
    applyChatEvent(queryClient, created(message(3, "aoi", { text: "いまどこ？" })), context, sync);
    // Read before the message…
    await reading.answer([conversation("c1")]);
    const row = findInLists(queryClient, "c1");
    expect(row?.lastMessage?.text).toBe("いまどこ？");
    expect(unreadOf(queryClient)?.count).toBe(1);

    // …or after it: the answer has it counted already, and it is not counted twice.
    const again = readingInbox(queryClient);
    applyChatEvent(queryClient, created(message(4, "aoi")), context, sync);
    await again.answer([
      conversation("c1", { unreadCount: 2 }, { lastSeq: 4n, lastMessage: message(4, "aoi") }),
    ]);
    expect(unreadOf(queryClient)?.count).toBe(2);
  });
});

describe("the connection opening again", () => {
  it("keeps the conversations nobody looks at to show, and to read again when opened", () => {
    const queryClient = new QueryClient();
    const held = {
      messages: [message(1, "aoi")],
      olderCursor: "",
      hasOlder: false,
      newerCursor: "",
    };
    queryClient.setQueryData(chatKeys.timeline("c1"), { ...held, hasNewer: false });
    queryClient.setQueryData(chatKeys.timeline("c2"), { ...held, hasNewer: true });
    resynchronize(queryClient, sync);
    expect(queryClient.getQueryData(chatKeys.timeline("c1"))).toBeDefined();
    expect(queryClient.getQueryState(chatKeys.timeline("c1"))?.isInvalidated).toBe(true);
    // Left in the middle of the history: it opens at the end again.
    expect(queryClient.getQueryData(chatKeys.timeline("c2"))).toBeUndefined();
  });
});
