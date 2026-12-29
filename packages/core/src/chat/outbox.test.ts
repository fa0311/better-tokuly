import { QueryClient } from "@tanstack/query-core";
import { Code, ConnectError, chat, create } from "@tokuly/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chatKeys } from "./keys";
import { Outbox, type OutboxItems, type Queued } from "./outbox";

interface File {
  size?: number;
  assetId?: string;
}
type Item = Queued<File>;

const said: string[] = [];
const left: [string, boolean][] = [];
let items: OutboxItems<Item>;
let online: boolean;
let mine: boolean;
/** What the server does with a text; nothing: it takes it. */
let answers: Record<string, () => Promise<never>>;
/** The uploads under way, each ended by the test. */
let uploads: ((assetId: string) => void)[];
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
  queryClient = new QueryClient();
  outbox = new Outbox<File, Item>({
    newId: () => `m${++ids}`,
    begin: (message) => message,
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
    readAgain: async () => {},
    stopTyping: () => said.push("typing over"),
    online: () => online,
    errorText: () => "why",
    left: ({ text }, sent) => left.push([text, sent]),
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
    expect(said).toEqual(["typing over", "send hi"]);
    expect(left).toEqual([["hi", true]]);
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
    expect(left).toEqual([["photo", false]]);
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

  it("goes the way of a secret talk where it is one", async () => {
    queryClient.setQueryData(
      chatKeys.conversation("c1"),
      create(chat.ConversationSchema, { id: "c1", kind: chat.ConversationKind.SECRET }),
    );
    send("hush");
    await flush();
    expect(said).toEqual(["typing over", "seal hush"]);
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
    expect(left).toEqual([["tunnel", true]]);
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

  it("does not come back after the account left", async () => {
    vi.useFakeTimers();
    answers.busy = away;
    send("busy");
    await vi.advanceTimersByTimeAsync(0);
    outbox.clear();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(said.filter((line) => line === "send busy")).toHaveLength(1);
    expect(items).toEqual({});
  });
});
