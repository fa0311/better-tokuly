import { QueryClient } from "@tanstack/query-core";
import { Code, ConnectError, chat, create } from "@tokuly/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chatKeys } from "./keys";
import { type Left, Outbox, type OutboxItems, type Queued } from "./outbox";

interface File {
  size?: number;
  assetId?: string;
}
type Item = Queued<File>;

const said: string[] = [];
const left: [string, Left][] = [];
let items: OutboxItems<Item>;
let online: boolean;
let mine: boolean;
/** What the server does with a text; nothing: it takes it. */
let answers: Record<string, () => Promise<never>>;
/** The uploads under way, each ended by the test. */
let uploads: ((assetId: string) => void)[];
/** What keeping the next message takes; nothing: it is kept at once. */
let holds: (() => Promise<void>) | undefined;
let queryClient: QueryClient;
let outbox: Outbox<File, Item>;

const sendMessage = async ({ text, clientId }: { text: string; clientId: string }) => {
  said.push(`send ${text}`);
  await answers[text]?.();
  return { message: create(chat.MessageSchema, { id: clientId, clientId, conversationId: "c1" }) };
};

beforeEach(() => {
  said.length = 0;
  left.length = 0;
  items = {};
  online = true;
  mine = true;
  answers = {};
  uploads = [];
  holds = undefined;
  queryClient = new QueryClient();
  outbox = new Outbox<File, Item>({
    newId: () => `m${++ids}`,
    begin: (message) => message,
    hold: async (_client, { text }) => {
      await holds?.();
      said.push(`kept ${text}`);
    },
    items: () => items,
    change: (change) => {
      items = change(items);
    },
    mine: () => mine,
    messages: () => ({ sendMessage }) as never,
    povs: () => ({}) as never,
    upload: (item, { keep, report }) =>
      Promise.all(
        item.files.map(async (file, index) => {
          if (file.assetId) return file.assetId;
          report(index, 0.5);
          const assetId = await new Promise<string>((resolve) => uploads.push(resolve));
          keep(index, { assetId });
          return assetId;
        }),
      ),
    sendSealed: async (_client, item) => {
      said.push(`seal ${item.text}`);
      return undefined;
    },
    sizeOf: ({ size }) => size,
    store: () => {},
    readAgain: async (client, conversationId) => {
      if (conversationId !== "s1") return;
      said.push("read");
      client.setQueryData(
        chatKeys.conversation("s1"),
        create(chat.ConversationSchema, { id: "s1", kind: chat.ConversationKind.SECRET }),
      );
    },
    stopTyping: () => said.push("typing over"),
    online: () => online,
    errorText: () => "why",
    left: ({ text }, how) => left.push([text, how]),
  });
});
afterEach(() => vi.useRealTimers());

let ids = 0;
const send = (text: string, files: File[] = []) => {
  outbox.send(queryClient, "c1", { text, files });
};
const settled = () => vi.waitFor(() => new Promise<void>((resolve) => queueMicrotask(resolve)));
const flush = async () => {
  for (let at = 0; at < 20; at++) await settled();
};
const held = (text: string) => items.c1?.find((item) => item.text === text);
const away = async () => {
  throw new ConnectError("away", Code.Unavailable);
};

describe("sending", () => {
  it("says that typing is over before the message goes", async () => {
    send("hi");
    await flush();
    expect(said).toEqual(["typing over", "kept hi", "send hi"]);
    expect(left).toEqual([["hi", "sent"]]);
    expect(items.c1).toEqual([]);
  });

  it("keeps the order of writing when an earlier message is still uploading", async () => {
    send("photo", [{}]);
    send("text");
    await flush();
    expect(said).not.toContain("send text");
    uploads[0]?.("a1");
    await flush();
    expect(said.filter((line) => line.startsWith("send"))).toEqual(["send photo", "send text"]);
  });

  it("counts a file by its size, and every file the same where one is not known", async () => {
    send("sized", [{ size: 90, assetId: "a" }, { size: 10 }]);
    await flush();
    expect(held("sized")?.progress).toBeCloseTo(0.05);
    outbox.clear();
    send("unsized", [{ size: 90, assetId: "a" }, {}]);
    await flush();
    expect(held("unsized")?.progress).toBeCloseTo(0.25);
  });

  it("does not send what was discarded while its files went up", async () => {
    send("photo", [{}]);
    await flush();
    outbox.discard(held("photo")!);
    uploads[0]?.("a1");
    await flush();
    expect(said).not.toContain("send photo");
    expect(left).toEqual([["photo", "discarded"]]);
  });

  it("sends nothing in the name of an account that left meanwhile", async () => {
    send("photo", [{}]);
    await flush();
    mine = false;
    uploads[0]?.("a1");
    await flush();
    expect(said).not.toContain("send photo");
    expect(items.c1).toEqual([]);
  });

  it("is kept before it goes, and waits for the person when what it carries cannot be used", async () => {
    let done = () => {};
    holds = () =>
      new Promise((resolve) => {
        done = resolve;
      });
    send("slow");
    await flush();
    expect(said).not.toContain("send slow");
    done();
    await flush();
    expect(said.slice(-2)).toEqual(["kept slow", "send slow"]);

    holds = async () => {
      throw new Error("too large");
    };
    send("large");
    await flush();
    expect(said).not.toContain("send large");
    expect(held("large")).toMatchObject({ status: "failed", error: "why" });
  });

  it("goes the way of a secret talk where it is one", async () => {
    queryClient.setQueryData(
      chatKeys.conversation("c1"),
      create(chat.ConversationSchema, { id: "c1", kind: chat.ConversationKind.SECRET }),
    );
    send("hush");
    await flush();
    expect(said).toEqual(["typing over", "kept hush", "seal hush"]);
  });
});

describe("what was not taken", () => {
  it("waits for the person when the server refused it, and lets the next one go", async () => {
    answers.no = async () => {
      throw new ConnectError("no", Code.PermissionDenied);
    };
    send("no");
    send("next");
    await flush();
    expect(held("no")).toMatchObject({ status: "failed", error: "why" });
    expect(said).toContain("send next");
  });

  it("goes out again by itself once the network is back, and once", async () => {
    online = false;
    answers.tunnel = away;
    send("tunnel");
    await flush();
    expect(held("tunnel")).toMatchObject({ status: "sending", waiting: true, tries: 0 });
    online = true;
    answers = {};
    outbox.resendWaiting(queryClient);
    outbox.resendWaiting(queryClient);
    await flush();
    expect(said.filter((line) => line === "send tunnel")).toHaveLength(2);
    expect(left).toEqual([["tunnel", "sent"]]);
  });

  it("is tried a few times while the network is there, then waits for the person", async () => {
    vi.useFakeTimers();
    answers.busy = away;
    send("busy");
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    expect(said.filter((line) => line === "send busy")).toHaveLength(6);
    expect(held("busy")).toMatchObject({ status: "failed", waiting: false });
    answers = {};
    outbox.retry(queryClient, held("busy")!);
    await vi.advanceTimersByTimeAsync(0);
    expect(items.c1).toEqual([]);
  });

  it("reads the secret talk of one an earlier run left, before it is sent", async () => {
    outbox.restore(queryClient, {
      clientId: "old",
      conversationId: "s1",
      createdAt: 1,
      text: "hush",
      files: [],
      secret: true,
      status: "sending",
      progress: 0,
    });
    await flush();
    expect(said).toEqual(["read", "seal hush"]);
  });

  it("does not come back after the account left", async () => {
    vi.useFakeTimers();
    answers.busy = away;
    send("busy");
    await vi.advanceTimersByTimeAsync(0);
    outbox.clear();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(said.filter((line) => line === "send busy")).toHaveLength(1);
    expect(items).toEqual({});
    // Its host may keep what is still to be sent.
    expect(left).toEqual([["busy", "away"]]);
  });
});
