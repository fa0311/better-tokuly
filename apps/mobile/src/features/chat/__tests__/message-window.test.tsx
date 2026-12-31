import { fromBinary, toBinary } from "@bufbuild/protobuf";
import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import { chat, create, fromDate } from "@tokuly/api";
import { chatKeys, type Timeline, timelineOf } from "@tokuly/core/chat";
import type { ReactNode } from "react";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { useLive } from "../live";
import { useMessageWindow } from "../message-window";
import { useOutbox } from "../outbox";
import type { Shown } from "../secret/shown";

/** A conversation of messages 1…60 on the server, paged 20 at a time; Aoi has read up to 55. */
const ALL = Array.from({ length: 60 }, (_, index) =>
  create(chat.MessageSchema, {
    id: `m${index + 1}`,
    conversationId: "c1",
    seq: BigInt(index + 1),
    kind: chat.MessageKind.TEXT,
    text: `message ${index + 1}`,
    sender: person({ id: index % 2 ? "me" : "aoi", handle: index % 2 ? "me" : "aoi" }),
  }),
);
const asked: string[] = [];

function page(from: number, to: number) {
  return create(chat.ListMessagesResponseSchema, {
    messages: ALL.slice(from - 1, to),
    olderCursor: `before:${from}`,
    hasOlder: from > 1,
    newerCursor: `after:${to}`,
    hasNewer: to < 60,
    readCursors: [{ userId: "aoi", joinedSeq: 0n, readSeq: 55n }],
  });
}

async function mockServer(input: string, init: { body: Uint8Array }): Promise<Response> {
  const method = new URL(input).pathname.split("/").pop();
  if (method !== "ListMessages") throw new Error(`unexpected ${method}`);
  const request = fromBinary(chat.ListMessagesRequestSchema, init.body);
  const position = request.position;
  asked.push(`${position.case}:${position.value ?? ""}`);
  const answer =
    position.case === "before"
      ? page(Number(position.value.split(":")[1]) - 20, Number(position.value.split(":")[1]) - 1)
      : page(41, 60);
  return new Response(toBinary(chat.ListMessagesResponseSchema, answer), {
    status: 200,
    headers: { "content-type": "application/proto" },
  });
}
jest.mock("expo/fetch", () => ({
  fetch: (input: string, init: { body: Uint8Array }) => mockServer(input, init),
}));

const me = { id: "me", handle: "me", displayName: "me" } as never;
const conversation = create(chat.ConversationSchema, {
  id: "c1",
  kind: chat.ConversationKind.DIRECT,
  lastSeq: 60n,
  viewer: { requestState: chat.RequestState.ACCEPTED, readSeq: 60n },
});

let queryClient: QueryClient;
const shown: Shown = { of: (timeline) => timeline?.messages ?? [], reading: false };
// Nothing of a test (garbage-collection timers of the cache) outlives it.
afterEach(() => queryClient.clear());

function render() {
  queryClient = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return renderHook(() => useMessageWindow("c1", conversation, me, shown), { wrapper });
}

const seqs = (rows: ReturnType<typeof useMessageWindow>["rows"]) =>
  rows.flatMap((row) => (row.type === "message" ? [Number(row.message.seq)] : []));

beforeEach(() => {
  asked.length = 0;
  useLive.getState().reset();
  useOutbox.setState({ items: {} });
});

describe("the message window", () => {
  it("has the row of what is unread by the time the list may open", async () => {
    queryClient = testQueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    const unread = create(chat.ConversationSchema, {
      id: "c1",
      kind: chat.ConversationKind.DIRECT,
      lastSeq: 60n,
      viewer: { requestState: chat.RequestState.ACCEPTED, readSeq: 50n, unreadCount: 10 },
    });
    // What each draw had once it was ready: the list decides where it opens in the first of them.
    const ready: string[][] = [];
    await renderHook(
      () => {
        const window = useMessageWindow("c1", unread, me, shown);
        if (!window.unread && !window.settling) ready.push(window.rows.map((row) => row.type));
      },
      { wrapper },
    );
    await waitFor(() => expect(ready.length).toBeGreaterThan(0));
    expect(ready[0]).toContain("unread");
  });

  it("opens on the newest page, and keeps the read cursors it brought", async () => {
    const { result } = await render();
    await waitFor(() => expect(result.current.unread).toBe(false));
    expect(seqs(result.current.rows)).toEqual(Array.from({ length: 20 }, (_, i) => 41 + i));
    expect(asked).toEqual(["aroundUnread:true"]);
    expect(useLive.getState().cursors.c1?.aoi?.readSeq).toBe(55n);
  });

  it("pages older messages in at the top, once however often scrolling asks", async () => {
    const { result } = await render();
    await waitFor(() => expect(result.current.unread).toBe(false));
    await act(async () => {
      result.current.loadOlder();
      result.current.loadOlder();
    });
    await waitFor(() => expect(seqs(result.current.rows)[0]).toBe(21));
    expect(asked).toEqual(["aroundUnread:true", "before:before:41"]);
    expect(seqs(result.current.rows)).toHaveLength(40);
    expect(result.current.hasOlder).toBe(true);

    await act(async () => result.current.loadOlder());
    await waitFor(() => expect(seqs(result.current.rows)[0]).toBe(1));
    expect(result.current.hasOlder).toBe(false);
    await act(async () => result.current.loadOlder());
    expect(asked).toHaveLength(3);
  });

  it("keeps the room of a message that disappeared until it is out of view", async () => {
    const { result } = await render();
    await waitFor(() => expect(result.current.unread).toBe(false));
    const over = fromDate(new Date(Date.now() - 1000));
    const key = chatKeys.timeline("c1");
    const held = queryClient.getQueryData<Timeline>(key) ?? timelineOf(page(41, 60));
    const messages = held.messages.map((message) =>
      message.seq === 50n ? { ...message, expiresAt: over } : message,
    );
    await act(async () => queryClient.setQueryData(key, { ...held, messages }));
    await waitFor(() =>
      expect(
        result.current.rows.some((row) => row.type === "message" && row.message.expiresAt),
      ).toBe(true),
    );
    const before = result.current.rows.map((row) => row.key);
    await act(async () =>
      queryClient.setQueryData(key, {
        ...held,
        messages: messages.filter((message) => message.seq !== 50n),
      }),
    );
    await waitFor(() =>
      expect(result.current.rows.filter((row) => row.type === "gone")).toHaveLength(1),
    );
    expect(result.current.rows.map((row) => row.key)).toEqual(before);
    await act(async () => result.current.keepNear(new Set(before.slice(-3))));
    expect(result.current.rows.filter((row) => row.type === "gone")).toHaveLength(0);
  });

  it("lets go of the message being edited or answered once anybody unsent it", async () => {
    const { result } = await render();
    await waitFor(() => expect(result.current.unread).toBe(false));
    const held = ALL[59] ?? null;
    expect(result.current.stillThere(held)).toBe(held);
    await act(async () => {
      queryClient.setQueryData<Timeline>(
        chatKeys.timeline("c1"),
        (old) =>
          old && {
            ...old,
            messages: old.messages.map((message) =>
              message.id === held?.id ? { ...message, deleted: true, text: "" } : message,
            ),
          },
      );
    });
    await waitFor(() => expect(result.current.stillThere(held)).toBeUndefined());
    expect(result.current.stillThere(ALL[58] ?? null)).toBe(ALL[58]);
  });

  it("draws a message on its way after the newest one", async () => {
    const { result } = await render();
    await waitFor(() => expect(result.current.unread).toBe(false));
    await act(async () =>
      useOutbox.setState({
        items: {
          c1: [
            {
              clientId: "k1",
              conversationId: "c1",
              createdAt: Date.now(),
              text: "on its way",
              files: [],
              account: { sessionId: "s", userId: "me", api: {} as never },
              status: "sending",
              progress: 0,
            },
          ],
        },
      }),
    );
    const last = result.current.rows.at(-1);
    expect(last?.type === "message" && last.message.text).toBe("on its way");
    expect(last?.type === "message" && last.pending?.status).toBe("sending");
  });
});
