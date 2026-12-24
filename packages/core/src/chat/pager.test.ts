import { QueryClient } from "@tanstack/query-core";
import { chat, create } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { chatKeys } from "./keys";
import { readTimeline } from "./message-cache";
import { type FetchPage, MessagePager, type Position } from "./pager";
import { opensBehind, type Timeline, timelineOf } from "./timeline";

const message = (seq: number) =>
  create(chat.MessageSchema, {
    id: `m${seq}`,
    conversationId: "c",
    seq: BigInt(seq),
    kind: chat.MessageKind.TEXT,
  });

/** A conversation of messages 1…100, served 10 at a time like the server pages them. */
const ALL = Array.from({ length: 100 }, (_, index) => message(index + 1));

function page(from: number, to: number): chat.ListMessagesResponse {
  const messages = ALL.slice(Math.max(0, from - 1), Math.min(100, to));
  return create(chat.ListMessagesResponseSchema, {
    messages,
    olderCursor: `before:${from}`,
    hasOlder: from > 1,
    newerCursor: `after:${to}`,
    hasNewer: to < 100,
  });
}

function serve(position: Position): chat.ListMessagesResponse {
  switch (position.case) {
    case "before": {
      const from = Number(position.value.split(":")[1]);
      return page(from - 10, from - 1);
    }
    case "after": {
      const to = Number(position.value.split(":")[1]);
      return page(to + 1, to + 10);
    }
    case "aroundMessageId": {
      const seq = Number(position.value.slice(1));
      if (seq > 100) throw new Error("MESSAGE_NOT_FOUND");
      return page(seq - 4, seq + 5);
    }
    case "aroundUnread":
      return page(41, 50);
    default:
      return page(91, 100);
  }
}

function pager() {
  const fetchPage = vi.fn<FetchPage>(async (_id, position) => serve(position));
  return { fetchPage, pager: new MessagePager(fetchPage) };
}

const seqs = (queryClient: QueryClient) =>
  readTimeline(queryClient, "c")?.messages.map((item) => Number(item.seq));

async function opened(pager: MessagePager, around?: string): Promise<QueryClient> {
  const queryClient = new QueryClient();
  queryClient.setQueryData(chatKeys.timeline("c"), await pager.first("c", around));
  return queryClient;
}

describe("message pager", () => {
  it("opens on the first unread message, or on the message asked for", async () => {
    const { pager: unread } = pager();
    expect(seqs(await opened(unread))).toEqual([41, 42, 43, 44, 45, 46, 47, 48, 49, 50]);
    const { pager: around } = pager();
    expect(seqs(await opened(around, "m20"))?.[0]).toBe(16);
  });

  it("opens normally when the message asked for is gone", async () => {
    const { pager: gone, fetchPage } = pager();
    expect(seqs(await opened(gone, "m500"))?.[0]).toBe(41);
    expect(fetchPage).toHaveBeenCalledTimes(2);
  });

  it("grows the window in both directions without gaps or doubles", async () => {
    const { pager: both } = pager();
    const queryClient = await opened(both);
    await both.loadOlder(queryClient, "c");
    await both.loadNewer(queryClient, "c");
    expect(seqs(queryClient)).toEqual(Array.from({ length: 30 }, (_, index) => 31 + index));
    expect(readTimeline(queryClient, "c")).toMatchObject({ hasOlder: true, hasNewer: true });
  });

  it("stops at the oldest message", async () => {
    const { pager: start, fetchPage } = pager();
    const queryClient = await opened(start, "m3");
    await start.loadOlder(queryClient, "c");
    expect(readTimeline(queryClient, "c")?.hasOlder).toBe(false);
    const calls = fetchPage.mock.calls.length;
    await start.loadOlder(queryClient, "c");
    expect(fetchPage).toHaveBeenCalledTimes(calls);
  });

  it("asks for the same page once while it is on its way", async () => {
    const { pager: busy, fetchPage } = pager();
    const queryClient = await opened(busy);
    await Promise.all([busy.loadOlder(queryClient, "c"), busy.loadOlder(queryClient, "c")]);
    expect(fetchPage).toHaveBeenCalledTimes(2);
  });

  it("catches up by starting over at the newest when too much was missed", async () => {
    const { pager: behind } = pager();
    const queryClient = await opened(behind);
    // At the live end as far as the client knows; the server has moved on by 50 messages.
    queryClient.setQueryData(chatKeys.timeline("c"), {
      ...readTimeline(queryClient, "c")!,
      hasNewer: false,
    });
    await behind.catchUp(queryClient, "c");
    expect(seqs(queryClient)?.at(-1)).toBe(100);
    expect(seqs(queryClient)?.[0]).toBe(91);
  });

  describe("a window from before, read again", () => {
    const heldUpTo = (to: number) => timelineOf({ ...page(to - 19, to), hasNewer: false });

    it("takes the newest messages where they join it, as far back as it goes", async () => {
      const { pager: again, fetchPage } = pager();
      const next = await again.first("c", undefined, undefined, heldUpTo(95));
      expect(next.messages.map((item) => Number(item.seq))).toEqual(
        Array.from({ length: 30 }, (_, index) => 71 + index),
      );
      expect(fetchPage).toHaveBeenCalledTimes(3);
      expect(fetchPage.mock.calls[0]?.[3]).toBe(100);
    });

    it("pages back without a gap from the part of a window the device kept", async () => {
      const { pager: again } = pager();
      // 1…95 was held; the device kept its end, without a cursor.
      const kept = { ...heldUpTo(95), olderCursor: "", hasOlder: true };
      const queryClient = new QueryClient();
      queryClient.setQueryData(chatKeys.timeline("c"), kept);
      await again.loadOlder(queryClient, "c");
      expect(seqs(queryClient)?.[0]).toBe(76);

      queryClient.setQueryData(
        chatKeys.timeline("c"),
        await again.first("c", undefined, undefined, kept),
      );
      await again.loadOlder(queryClient, "c");
      expect(seqs(queryClient)).toEqual(Array.from({ length: 40 }, (_, index) => 61 + index));
    });

    it("drops what was unsent further back than the newest page", async () => {
      const { pager: again, fetchPage } = pager();
      const second = page(81, 90);
      fetchPage.mockResolvedValueOnce(page(91, 100)).mockResolvedValueOnce({
        ...second,
        messages: second.messages.filter((item) => item.seq !== 85n),
      });
      const next = await again.first("c", undefined, undefined, heldUpTo(95));
      expect(next.messages.some((item) => item.seq === 85n)).toBe(false);
      expect(next.messages.some((item) => item.seq === 84n)).toBe(true);
    });

    it("opens as new when more was said than one page holds", async () => {
      const { pager: again } = pager();
      const next = await again.first("c", undefined, undefined, heldUpTo(60));
      expect(next.messages[0]?.seq).toBe(41n);
    });

    it("opens at the message asked for all the same", async () => {
      const { pager: again } = pager();
      const next = await again.first("c", "m20", undefined, heldUpTo(95));
      expect(next.messages[0]?.seq).toBe(16n);
    });
  });

  describe("a window on screen when the connection comes back", () => {
    const heldFrom = (from: number, to: number) => {
      const queryClient = new QueryClient();
      queryClient.setQueryData(chatKeys.timeline("c"), {
        ...timelineOf(page(from, to)),
        hasNewer: false,
      });
      return queryClient;
    };

    it("takes what was edited, unsent and said meanwhile, and keeps what is above", async () => {
      const { pager: back } = pager();
      const queryClient = heldFrom(71, 95);
      queryClient.setQueryData(chatKeys.timeline("c"), (held?: Timeline) => ({
        ...held!,
        messages: held!.messages.map((item) =>
          item.seq === 93n ? { ...item, text: "before it was unsent" } : item,
        ),
      }));
      await back.refresh(queryClient, "c");
      expect(seqs(queryClient)).toEqual(Array.from({ length: 30 }, (_, index) => 71 + index));
      const now = readTimeline(queryClient, "c")!;
      expect(now.messages.find((item) => item.seq === 93n)?.text).toBe("");
      expect(now).toMatchObject({ olderCursor: "before:71", hasOlder: true, hasNewer: false });
    });

    it("drops a message that is no longer there", async () => {
      const { pager: back, fetchPage } = pager();
      const queryClient = heldFrom(85, 100);
      const newest = page(91, 100);
      fetchPage.mockResolvedValueOnce({
        ...newest,
        messages: newest.messages.filter((item) => item.seq !== 95n),
      });
      await back.refresh(queryClient, "c");
      expect(seqs(queryClient)).not.toContain(95);
      expect(seqs(queryClient)).toContain(85);
    });

    it("starts over at the newest when too much was said", async () => {
      const { pager: back } = pager();
      const queryClient = heldFrom(41, 60);
      await back.refresh(queryClient, "c");
      expect(seqs(queryClient)?.[0]).toBe(91);
    });
  });

  it("opens behind only while what is missing is being read", () => {
    const held = timelineOf({ ...page(80, 95), hasNewer: false });
    expect(opensBehind(held, 100n, "fetching")).toBe(true);
    expect(opensBehind(held, 100n, "paused")).toBe(false);
    expect(opensBehind(held, 95n, "fetching")).toBe(false);
    expect(opensBehind(undefined, 100n, "fetching")).toBe(false);
  });

  it("jumps to a message that is not held", async () => {
    const { pager: jump } = pager();
    const queryClient = await opened(jump);
    await jump.showMessage(queryClient, "c", "m80");
    expect(seqs(queryClient)?.[0]).toBe(76);
  });

  it("opens a conversation nobody had open at the message asked for", async () => {
    const { pager: jump, fetchPage } = pager();
    const queryClient = new QueryClient();
    await jump.showMessage(queryClient, "c", "m80");
    expect(seqs(queryClient)?.[0]).toBe(76);
    expect(fetchPage).toHaveBeenCalledTimes(1);

    const { pager: gone } = pager();
    await expect(gone.showMessage(new QueryClient(), "c", "m101")).rejects.toThrow(
      "MESSAGE_NOT_FOUND",
    );
  });

  it("jumps even while the conversation's first read is on its way elsewhere", async () => {
    const { pager: jump } = pager();
    const queryClient = new QueryClient();
    const opening = queryClient.fetchQuery({
      queryKey: chatKeys.timeline("c"),
      queryFn: () => jump.first("c"),
    });
    await Promise.all([opening, jump.showMessage(queryClient, "c", "m80")]);
    expect(seqs(queryClient)?.[0]).toBe(76);
  });
});
