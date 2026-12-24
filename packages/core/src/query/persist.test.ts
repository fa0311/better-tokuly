import { dehydrate, hydrate, QueryClient } from "@tanstack/query-core";
import { chat, create, fromDate, toMillis } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { friendKeys } from "../friends/keys";
import {
  decodeKept,
  encodeKept,
  isKept,
  KEPT_CONVERSATIONS,
  KEPT_MAX_AGE_MS,
  KEPT_MESSAGES,
  KEPT_VERSION,
  type KeptClient,
  shouldKeep,
} from "./persist";

const viewer = { handle: "haru" };

const message = (seq: number) =>
  create(chat.MessageSchema, {
    id: `m${seq}`,
    seq: BigInt(seq),
    text: `こんにちは ${seq}`,
    createdAt: fromDate(new Date(1_700_000_000_000 + seq)),
  });

function copyOf(client: QueryClient, timestamp = Date.now()): KeptClient {
  return {
    timestamp,
    buster: KEPT_VERSION,
    clientState: dehydrate(client, { shouldDehydrateQuery: shouldKeep(viewer) }),
  };
}

function restored(text: string): QueryClient {
  const next = new QueryClient();
  const copy = decodeKept(text);
  if (copy) hydrate(next, copy.clientState);
  return next;
}

describe("what is kept", () => {
  it("keeps the lists a cold start shows, and the viewer's own profile only", () => {
    expect(isKept(["chat", "list", "inbox"], viewer)).toBe(true);
    expect(isKept(["chat", "timeline", "c1"], viewer)).toBe(true);
    expect(isKept(["notes", "timeline", "home"], viewer)).toBe(true);
    expect(isKept(["notify", "inbox", "all"], viewer)).toBe(true);
    expect(isKept(["social", "friends"], viewer)).toBe(true);
    expect(isKept(friendKeys.list(""), viewer)).toBe(true);
    expect(isKept(friendKeys.playing, viewer)).toBe(false);
    expect(isKept(["geo", "lastPins"], viewer)).toBe(true);
    expect(isKept(["geo", "ghost"], viewer)).toBe(false);
    expect(isKept(["identity", "settings"], viewer)).toBe(true);
    expect(isKept(["identity", "profile", "haru"], viewer)).toBe(true);
    expect(isKept(["identity", "profile", "mio"], viewer)).toBe(false);
    expect(isKept(["chat", "list", "requests"], viewer)).toBe(false);
    expect(isKept(["chat", "search", "c1", "ひみつ"], viewer)).toBe(false);
    expect(isKept(["notes", "timeline", "user", "u2", 0], viewer)).toBe(false);
    expect(isKept(["wallet", "balance"], viewer)).toBe(false);
    // No handle yet: nobody's profile is "the own one".
    expect(isKept(["identity", "profile", ""], { handle: "" })).toBe(false);
  });

  it("writes API messages and reads them back as they were: 64-bit numbers, times, bytes", () => {
    const client = new QueryClient();
    client.setQueryData(["chat", "timeline", "c1"], {
      messages: [message(1), message(2)],
      olderCursor: "",
      hasOlder: false,
      newerCursor: "",
      hasNewer: false,
    });
    client.setQueryData(["chat", "unread"], { waveform: new Uint8Array([0, 128, 255]) });
    const next = restored(encodeKept(copyOf(client)) ?? "");
    const kept = next.getQueryData<{ messages: chat.Message[] }>(["chat", "timeline", "c1"]);
    expect(kept?.messages[1]?.seq).toBe(2n);
    expect(kept?.messages[1]?.text).toBe("こんにちは 2");
    expect(toMillis(kept?.messages[1]?.createdAt)).toBe(1_700_000_000_002);
    expect(next.getQueryData<{ waveform: Uint8Array }>(["chat", "unread"])?.waveform).toEqual(
      new Uint8Array([0, 128, 255]),
    );
  });

  it("leaves out what is not kept, and a query that failed or never answered", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    // A marker no other part of the copy can hold (its timestamp is a number, and once in a
    // hundred runs that number contained the balance this test used to look for).
    client.setQueryData(["wallet", "balance"], { coins: 500, memo: "never-kept-balance" });
    await client
      .fetchQuery({
        queryKey: ["notify", "inbox", "all"],
        queryFn: () => Promise.reject(new Error("no")),
      })
      .catch(() => {});
    const text = encodeKept(copyOf(client)) ?? "";
    expect(text).not.toContain("never-kept-balance");
    expect(decodeKept(text)?.clientState.queries).toEqual([]);
  });

  it("keeps the first page of a list and the newest messages of a window", () => {
    const client = new QueryClient();
    client.setQueryData(["notes", "timeline", "home"], {
      pages: [{ notes: ["a"] }, { notes: ["b"] }],
      pageParams: ["", "next"],
    });
    client.setQueryData(["chat", "timeline", "c1"], {
      messages: Array.from({ length: KEPT_MESSAGES + 5 }, (_, index) => message(index)),
      olderCursor: "old",
      hasOlder: false,
      newerCursor: "",
      hasNewer: false,
    });
    const next = restored(encodeKept(copyOf(client)) ?? "");
    expect(next.getQueryData(["notes", "timeline", "home"])).toEqual({
      pages: [{ notes: ["a"] }],
      pageParams: [""],
    });
    const kept = next.getQueryData<{ messages: chat.Message[]; hasOlder: boolean }>([
      "chat",
      "timeline",
      "c1",
    ]);
    expect(kept?.messages).toHaveLength(KEPT_MESSAGES);
    expect(kept?.messages[0]?.seq).toBe(5n);
    // The cursor pointed before the ones left out: paging back with it would skip them.
    expect(kept).toMatchObject({ hasOlder: true, olderCursor: "" });
  });

  it("keeps the windows of the conversations read last", () => {
    const client = new QueryClient();
    for (let index = 0; index < KEPT_CONVERSATIONS + 3; index++)
      client.setQueryData(
        ["chat", "timeline", `c${index}`],
        { messages: [message(index)] },
        { updatedAt: 1_000 + index },
      );
    const kept = decodeKept(encodeKept(copyOf(client)) ?? "")?.clientState.queries.map(
      (query) => query.queryKey[2],
    );
    expect(kept).toHaveLength(KEPT_CONVERSATIONS);
    expect(kept).not.toContain("c0");
    expect(kept).toContain(`c${KEPT_CONVERSATIONS + 2}`);
  });

  it("leaves the message windows out of a copy that would be too long", () => {
    const client = new QueryClient();
    client.setQueryData(["chat", "list", "inbox"], {
      pages: [{ items: ["c1"] }],
      pageParams: [""],
    });
    client.setQueryData(["chat", "timeline", "c1"], {
      messages: [create(chat.MessageSchema, { id: "long", text: "あ".repeat(3_100_000) })],
    });
    const copy = decodeKept(encodeKept(copyOf(client)) ?? "");
    expect(copy?.clientState.queries.map((query) => query.queryKey)).toEqual([
      ["chat", "list", "inbox"],
    ]);
  });

  it("does not read a copy that is too old, of another version, or cut off", () => {
    const client = new QueryClient();
    client.setQueryData(["chat", "unread"], { total: 3 });
    const text = encodeKept(copyOf(client, 1_000)) ?? "";
    expect(decodeKept(text, 1_000 + KEPT_MAX_AGE_MS)).toBeDefined();
    expect(decodeKept(text, 1_001 + KEPT_MAX_AGE_MS)).toBeUndefined();
    expect(
      decodeKept(text.replace(`"buster":"${KEPT_VERSION}"`, '"buster":"0"'), 1_000),
    ).toBeUndefined();
    expect(decodeKept(text.slice(0, -10), 1_000)).toBeUndefined();
    expect(decodeKept("", 1_000)).toBeUndefined();
  });
});
