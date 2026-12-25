import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { chat, create, fromDate } from "@tokuly/api";
import type { i18n } from "i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { decodeKept, encodeKept, KEPT_VERSION } from "../query";
import { noteServerTime } from "../server/clock";
import { account } from "../testing/person";
import { readConversation } from "./conversation-cache";
import { messagesExpired, watchDisappearing } from "./disappeared";
import { canSetDisappearing, disappearingTimes } from "./disappearing";
import { applyChatEvent, type ChatSync } from "./events";
import { chatKeys } from "./keys";
import { readTimeline, storeCreated } from "./message-cache";
import { reachedSeq } from "./model";
import { MessagePager } from "./pager";
import { chatSentences } from "./preview";
import { leavesGap, type Timeline, timelineOf } from "./timeline";

const NOW = new Date(2026, 10, 3, 10).getTime();
const MINUTE = 60_000;

/** Message `seq`, gone `minutes` from now where given. */
const message = (seq: number, minutes?: number, more: Partial<chat.Message> = {}) => ({
  ...create(chat.MessageSchema, {
    id: `m${seq}`,
    seq: BigInt(seq),
    conversationId: "c",
    kind: chat.MessageKind.TEXT,
    text: `text ${seq}`,
    sender: account("aoi"),
    createdAt: fromDate(new Date(NOW)),
    expiresAt: minutes === undefined ? undefined : fromDate(new Date(NOW + minutes * MINUTE)),
  }),
  ...more,
});

const quoting = (seq: number, quoted: chat.Message) =>
  message(seq, undefined, {
    replyTo: create(chat.ReplyReferenceSchema, {
      messageId: quoted.id,
      seq: quoted.seq,
      text: quoted.text,
      expiresAt: quoted.expiresAt,
    }),
  });

const conversation = (lastMessage?: chat.Message, lastSeq = lastMessage?.seq ?? 0n) =>
  create(chat.ConversationSchema, {
    id: "c",
    kind: chat.ConversationKind.DIRECT,
    lastMessage,
    lastSeq,
    lastActivityAt: fromDate(new Date(NOW)),
    viewer: { requestState: chat.RequestState.ACCEPTED },
  });

const windowOf = (messages: chat.Message[], more: Partial<Timeline> = {}): Timeline => ({
  ...timelineOf({ messages, olderCursor: "", hasOlder: false, newerCursor: "", hasNewer: false }),
  ...more,
});

const texts = (client: QueryClient) =>
  readTimeline(client, "c")?.messages.map((held) => held.text) ?? [];
const preview = (client: QueryClient) => readConversation(client, "c")?.lastMessage?.text;

let client: QueryClient;
let fetchConversation: ReturnType<typeof vi.fn<ChatSync["fetchConversation"]>>;
let sync: ChatSync;
let stop = () => {};

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  client = new QueryClient();
  fetchConversation = vi.fn<ChatSync["fetchConversation"]>(async () => {});
  const nothing = async (): Promise<chat.ListMessagesResponse> => {
    throw new Error("nothing is fetched");
  };
  sync = {
    pager: new MessagePager(nothing),
    fetchConversation,
    messagesExpired: (queryClient, event) => messagesExpired(queryClient, event, sync),
  };
});

afterEach(() => {
  stop();
  stop = () => {};
  client.clear();
  noteServerTime(1, 1);
  vi.useRealTimers();
});

const watch = () => {
  stop = watchDisappearing(client, sync);
};
const hold = (timeline: Timeline | undefined, held = timeline?.messages.at(-1)) => {
  if (timeline) client.setQueryData(chatKeys.timeline("c"), timeline);
  client.setQueryData(chatKeys.conversation("c"), conversation(held));
  client.setQueryData(chatKeys.list("inbox"), {
    pages: [{ conversations: [conversation(held)], nextCursor: "" }],
    pageParams: [""],
  });
};

describe("a message whose time is over", () => {
  it("leaves the window and the preview at that moment, without a network", () => {
    hold(windowOf([message(1), message(2, 5), message(3, 10)]));
    watch();
    vi.advanceTimersByTime(5 * MINUTE - 1);
    expect(texts(client)).toEqual(["text 1", "text 2", "text 3"]);
    vi.advanceTimersByTime(1);
    expect(texts(client)).toEqual(["text 1", "text 3"]);
    expect(preview(client)).toBe("text 3");
    vi.advanceTimersByTime(5 * MINUTE);
    expect(texts(client)).toEqual(["text 1"]);
    expect(preview(client)).toBe("text 1");
    const [row] =
      client.getQueryData<{ pages: { conversations: chat.Conversation[] }[] }>(
        chatKeys.list("inbox"),
      )?.pages[0]?.conversations ?? [];
    expect(row?.lastMessage?.text).toBe("text 1");
    expect(fetchConversation).not.toHaveBeenCalled();
  });

  it("is noticed when it arrives after the watching began, and sooner than what was held", () => {
    hold(windowOf([message(1, 60)]));
    watch();
    storeCreated(client, message(2, 1));
    vi.advanceTimersByTime(MINUTE);
    expect(texts(client)).toEqual(["text 1"]);
  });

  it("goes at once when its time was over before the app started", () => {
    hold(windowOf([message(1), message(2, -5)]));
    watch();
    vi.advanceTimersByTime(0);
    expect(texts(client)).toEqual(["text 1"]);
  });

  it("goes when its time is further away than a timer can count", () => {
    hold(windowOf([message(1), message(2, 90 * 24 * 60)]));
    watch();
    vi.advanceTimersByTime(89 * 24 * 60 * MINUTE);
    expect(texts(client)).toHaveLength(2);
    vi.advanceTimersByTime(24 * 60 * MINUTE);
    expect(texts(client)).toEqual(["text 1"]);
  });

  it("takes the quotes of it along", () => {
    const quoted = message(1, 5);
    hold(windowOf([quoted, quoting(2, quoted)]));
    watch();
    vi.advanceTimersByTime(5 * MINUTE);
    const reply = readTimeline(client, "c")?.messages[0];
    expect(reply?.text).toBe("text 2");
    expect(reply?.replyTo).toMatchObject({ messageId: "m1", unavailable: true, text: "" });
  });

  it("leaves the pins, the hits of a search and the shared media", () => {
    const page = { messages: [message(1), message(2, 5)] };
    client.setQueryData(chatKeys.pinned("c"), { pages: [page], pageParams: [""] });
    client.setQueryData(chatKeys.search("c", "text"), { pages: [page], pageParams: [""] });
    const hits = (messages: chat.Message[]) =>
      create(chat.ConversationHitsSchema, {
        conversation: conversation(message(1)),
        messages,
        count: messages.length,
      });
    client.setQueryData(chatKeys.searchAll("text"), {
      pages: [{ conversations: [hits(page.messages), hits([message(2, 5)])] }],
      pageParams: [""],
    });
    const media = chatKeys.media("c", chat.SharedMediaFilter.VISUAL);
    const item = create(chat.SharedMediaSchema, {
      messageId: "m2",
      expiresAt: message(2, 5).expiresAt,
    });
    client.setQueryData(media, { pages: [{ items: [item] }], pageParams: [""] });
    watch();
    vi.advanceTimersByTime(5 * MINUTE);
    for (const key of [chatKeys.pinned("c"), chatKeys.search("c", "text")])
      expect(
        client.getQueryData<{ pages: { messages: unknown[] }[] }>(key)?.pages[0]?.messages,
      ).toHaveLength(1);
    expect(client.getQueryData<{ pages: { items: unknown[] }[] }>(media)?.pages[0]?.items).toEqual(
      [],
    );
    const found = client.getQueryData<{ pages: { conversations: chat.ConversationHits[] }[] }>(
      chatKeys.searchAll("text"),
    )?.pages[0]?.conversations;
    expect(found?.map((hit) => [hit.count, hit.messages.length])).toEqual([[1, 1]]);
  });

  it("asks once what the preview is now when no window tells, also with a clock ahead of the server's", () => {
    fetchConversation.mockImplementation(async () => {
      // The server's clock is behind: it still has the message.
      client.setQueryData(chatKeys.conversation("c"), conversation(message(2, 5)));
    });
    hold(undefined, message(2, 5));
    watch();
    vi.advanceTimersByTime(5 * MINUTE);
    return vi.advanceTimersByTimeAsync(MINUTE).then(() => {
      expect(fetchConversation).toHaveBeenCalledTimes(1);
      expect(preview(client)).toBeUndefined();
    });
  });
});

describe("a device whose clock is wrong", () => {
  it("behind: shows what is over no longer than until the server says what time it is", () => {
    hold(windowOf([message(1), message(2, 5)]));
    watch();
    noteServerTime(NOW + 6 * MINUTE);
    expect(texts(client)).toEqual(["text 1"]);
    // And from then on it goes by the server's time.
    hold(windowOf([message(1), message(3, 8)]));
    vi.advanceTimersByTime(2 * MINUTE - 1);
    expect(texts(client)).toEqual(["text 1", "text 3"]);
    vi.advanceTimersByTime(1);
    expect(texts(client)).toEqual(["text 1"]);
  });

  it("ahead: what it took away too early is read again, once", async () => {
    const page = create(chat.ListMessagesResponseSchema, { messages: [message(1), message(2, 5)] });
    const fetchPage = vi.fn(async () => page);
    sync = { ...sync, pager: new MessagePager(fetchPage) };
    hold(windowOf([message(1), message(2, 5)]));
    const onScreen = new QueryObserver(client, {
      queryKey: chatKeys.timeline("c"),
      queryFn: () => windowOf([]),
      staleTime: Number.POSITIVE_INFINITY,
    });
    const leave = onScreen.subscribe(() => {});
    vi.setSystemTime(NOW + 60 * MINUTE);
    watch();
    vi.advanceTimersByTime(1);
    expect(texts(client)).toEqual(["text 1"]);
    noteServerTime(NOW);
    await vi.advanceTimersByTimeAsync(1);
    expect(texts(client)).toEqual(["text 1", "text 2"]);
    noteServerTime(NOW, NOW + 30 * MINUTE);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetchPage).toHaveBeenCalledTimes(1);
    leave();
  });
});

describe("messagesExpired", () => {
  const expired = (...messageIds: string[]) =>
    applyChatEvent(
      client,
      {
        case: "messagesExpired",
        value: create(chat.MessagesExpiredSchema, { conversationId: "c", messageIds }),
      },
      { myId: "me" },
      sync,
    );

  it("takes them away whatever this clock says, and nothing else", () => {
    const quoted = message(2, 60);
    hold(windowOf([message(1, 60), quoted, quoting(3, quoted)]));
    expired("m2");
    expect(texts(client)).toEqual(["text 1", "text 3"]);
    expect(readTimeline(client, "c")?.messages[1]?.replyTo?.unavailable).toBe(true);
    expect(fetchConversation).not.toHaveBeenCalled();
  });

  it("reads the conversation when its preview is not known", () => {
    hold(undefined, message(2, 60));
    expired("m2");
    expect(preview(client)).toBeUndefined();
    expect(fetchConversation).toHaveBeenCalledTimes(1);
  });
});

describe("the window's end after messages disappeared", () => {
  it("still reaches as far as it did: the next message leaves no gap", () => {
    hold(windowOf([message(1), message(2, 5)]));
    watch();
    vi.advanceTimersByTime(5 * MINUTE);
    const timeline = readTimeline(client, "c");
    expect(timeline && reachedSeq(timeline)).toBe(2n);
    expect(timeline && leavesGap(timeline, message(3))).toBe(false);
    expect(timeline && leavesGap(timeline, message(4))).toBe(true);
    expect(storeCreated(client, message(3)).missed).toBe(false);
    expect(texts(client)).toEqual(["text 1", "text 3"]);
  });

  it("is told by the server for a window read afterwards", () => {
    const read = timelineOf({
      messages: [message(1)],
      olderCursor: "",
      hasOlder: false,
      newerCursor: "",
      hasNewer: false,
      reachedSeq: 7n,
    });
    expect(leavesGap(read, message(8))).toBe(false);
    expect(leavesGap(read, message(9))).toBe(true);
  });
});

describe("the copy on the device", () => {
  it("is read back without what disappeared since", () => {
    const queries = [
      [chatKeys.timeline("c"), windowOf([message(1), message(2, 5)])],
      [chatKeys.conversation("c"), conversation(message(2, 5))],
    ].map(([queryKey, data]) => ({
      queryKey,
      queryHash: JSON.stringify(queryKey),
      state: { data, status: "success", fetchStatus: "idle", dataUpdatedAt: NOW },
    }));
    const text = encodeKept({
      timestamp: NOW,
      buster: KEPT_VERSION,
      clientState: { mutations: [], queries } as never,
    });
    const read = (at: number) => decodeKept(text ?? "", at)?.clientState.queries ?? [];
    const messages = (at: number) =>
      (read(at)[0]?.state.data as Timeline | undefined)?.messages.length;
    expect(messages(NOW)).toBe(2);
    expect(messages(NOW + 5 * MINUTE)).toBe(1);
    expect((read(NOW + 5 * MINUTE)[1]?.state.data as chat.Conversation | undefined)?.id).toBe("c");
    expect(
      (read(NOW + 5 * MINUTE)[1]?.state.data as chat.Conversation | undefined)?.lastMessage,
    ).toBeUndefined();
  });
});

describe("the setting", () => {
  it("offers a minute and an hour to two people only, and says each time", () => {
    const group = { kind: chat.ConversationKind.GROUP };
    expect(disappearingTimes(conversation())).toEqual([0, 60, 3600, 86_400, 604_800, 7_776_000]);
    expect(disappearingTimes(group)).toEqual([0, 86_400, 604_800, 7_776_000]);
    const t = (key: string, options?: { count: number }) => `${key} ${options?.count ?? ""}`.trim();
    const said = chatSentences({ language: "ja", t, getFixedT: () => t } as unknown as i18n);
    expect([0, 60, 3600, 86_400, 604_800, 7_776_000].map(said.disappearingTimeText)).toEqual([
      "disappearing.off",
      "disappearing.minutes 1",
      "disappearing.hours 1",
      "disappearing.hours 24",
      "disappearing.days 7",
      "disappearing.days 90",
    ]);
  });

  it("is set by either of two people who accepted, and by a group's managers", () => {
    const as = (kind: chat.ConversationKind, role: chat.MemberRole, more = {}) =>
      canSetDisappearing(
        create(chat.ConversationSchema, {
          kind,
          viewer: { requestState: chat.RequestState.ACCEPTED, role },
          ...more,
        }),
      );
    const { DIRECT, GROUP, SECRET } = chat.ConversationKind;
    const { MEMBER, ADMIN, OWNER } = chat.MemberRole;
    expect(as(DIRECT, MEMBER)).toBe(true);
    expect(as(DIRECT, MEMBER, { readOnly: true })).toBe(false);
    expect(as(DIRECT, MEMBER, { viewer: { requestState: chat.RequestState.PENDING } })).toBe(false);
    expect(as(SECRET, MEMBER)).toBe(false);
    expect([MEMBER, ADMIN, OWNER].map((role) => as(GROUP, role))).toEqual([false, true, true]);
  });
});
