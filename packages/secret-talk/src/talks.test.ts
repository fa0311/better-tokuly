import { ConnectError, chat, common, create, errorReason } from "@tokuly/api";
import { accountPerson } from "@tokuly/core/chat";
import { describe, expect, it, vi } from "vitest";
import { SecretClient } from "./client";
import { seal } from "./files";
import { noSecrets, type SecretState } from "./state";
import { type DeviceStore, MemoryStore } from "./store";
import { SecretTalks, type TalksOptions } from "./talks";
import { desk } from "./testing/stores";

const ME = "0a000000-0000-4000-8000-00000000000a";
const TALK = "0c000000-0000-4000-8000-00000000000c";

class Store extends MemoryStore implements DeviceStore {
  broken = false;
  closed = false;
  async close() {
    this.closed = true;
  }
}

function setUp(server: Record<string, unknown> = {}) {
  let state: SecretState = noSecrets();
  const stores: Store[] = [];
  const answers = {
    listUnsent: async () => ({ messageIds: [], last: 0n, hasMore: false }),
    registerDevice: async () => ({ device: { id: "0d000000-0000-4000-8000-00000000000d" } }),
    uploadKeyPackages: async () => ({
      keyPackageIds: Array.from({ length: 20 }, (_, i) => `${i}`),
    }),
    getGroup: async () => ({ epoch: 0n, open: false, devices: [] }),
    listWelcomes: async () => ({ welcomes: [] }),
    listCommits: async () => ({ commits: [] }),
    ...server,
  };
  const kept = new Map<string, unknown>();
  const options: TalksOptions = {
    userId: ME,
    talks: () => answers as unknown as ReturnType<TalksOptions["talks"]>,
    messages: () => ({}) as ReturnType<TalksOptions["messages"]>,
    openStore: () => {
      const store = new Store();
      void store.write([...kept]);
      stores.push(store);
      return store;
    },
    change: (update) => {
      state = { ...state, ...update(state) };
    },
    files: { desk, download: async () => new Blob(), address: async () => "", release: () => {} },
  };
  return { talks: new SecretTalks(options), stores, kept, state: () => state };
}

const said = (text: string, seq: number) => ({
  kind: "message",
  sender: ME,
  seq,
  payload: { t: "text", text },
});

describe("an account's secret talks", () => {
  it("shows what was kept, also when a message was unsent before the talk was opened", async () => {
    const { talks, kept, state } = setUp();
    kept.set(`plain/${TALK}/one`, said("one", 1)).set(`plain/${TALK}/two`, said("two", 2));
    await talks.forget(TALK, ["one"]);
    await talks.sync(TALK, [ME]);
    expect(Object.keys(state().plain[TALK] ?? {})).toEqual(["two"]);
    expect(state().status[TALK]).toBe("pending");
  });

  it("reads a file for a report, and has none when it breaks off at its last byte", async () => {
    const { talks, kept } = setUp();
    // More than one record: the first opens well either way.
    const content = new Blob([new Uint8Array(1_500_000).fill(7)]);
    const { bytes, part } = await seal(content, { contentType: "video/mp4" }, desk);
    const sealed = new Uint8Array(await new Response(bytes.stream() as BodyInit).arrayBuffer());
    const damaged = sealed.slice();
    damaged[damaged.length - 1]! ^= 1;
    for (const [id, stored] of Object.entries({ whole: sealed, damaged })) {
      const items = [{ kind: "video", file: { ...part, url: id } }];
      kept.set(`plain/${TALK}/${id}`, { ...said("", 1), payload: { t: "media", items } });
      kept.set(`file/${TALK}/${id}/${id}`, new Blob([stored]));
    }
    const read = (id: string) =>
      talks.readFile({ conversationId: TALK, messageId: id, assetId: id });
    expect((await read("whole"))?.content.size).toBe(content.size);
    expect(await read("damaged")).toBeUndefined();
    expect(await read("another")).toBeUndefined();
  });

  it("says a sync failed, and takes a new store when the first did not open", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    let down = true;
    const { talks, stores, state } = setUp({
      getGroup: async () => {
        if (down) throw new Error("offline");
        return { epoch: 0n, open: false, devices: [] };
      },
    });
    await talks.sync(TALK, [ME]);
    expect(state().status[TALK]).toBe("failed");
    down = false;
    if (stores[0]) stores[0].broken = true;
    await talks.sync(TALK, [ME]);
    expect(state().status[TALK]).toBe("pending");
    expect(stores).toHaveLength(2);
    error.mockRestore();
  });

  it("keeps the server's reason on what could not be sent, and says when the keys are not there yet", async () => {
    const refused = new ConnectError("no", undefined, new Headers({ "x-tokuly-error": "BLOCKED" }));
    const { talks } = setUp({
      getGroup: async () => {
        throw refused;
      },
    });
    const failed = await talks
      .send(TALK, [ME], "c", { t: "text", text: "a" })
      .catch((error: unknown) => error);
    expect(errorReason(failed)).toBe("BLOCKED");
    const early = await setUp()
      .talks.send(TALK, [ME], "c", { t: "text", text: "a" })
      .catch((error: unknown) => error);
    expect(errorReason(early)).toBe("SECRET_TALK_NOT_READY");
  });

  it("brings every talk it synced up to date when the connection is back", async () => {
    const asked: string[] = [];
    const { talks } = setUp({
      getGroup: async ({ conversationId }: { conversationId: string }) => {
        asked.push(conversationId);
        return { epoch: 0n, open: false, devices: [] };
      },
    });
    await talks.sync(TALK, [ME]);
    asked.length = 0;
    talks.resynchronize();
    await vi.waitFor(() => expect(asked).toEqual([TALK]));
  });

  it("shows nothing and opens nothing once closed", async () => {
    const { talks, stores, state } = setUp();
    await talks.sync(TALK, [ME]);
    const before = state();
    await talks.close();
    expect(stores[0]?.closed).toBe(true);
    await talks.sync(TALK, [ME]);
    expect(stores).toHaveLength(1);
    expect(state()).toBe(before);
  });
});

describe("the way to them", () => {
  const conversation = create(chat.ConversationSchema, {
    id: TALK,
    members: [accountPerson(create(common.UserSummarySchema, { id: ME }))],
  });

  it("loads once per account, lets go of the one before, and loads again after a failure", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const opened: Array<{ userId: string; talks: SecretTalks }> = [];
    let fail = true;
    let state: SecretState = noSecrets();
    const client = new SecretClient({
      open: async (userId) => {
        if (fail) throw new Error("no network");
        const { talks } = setUp();
        opened.push({ userId, talks });
        return talks;
      },
      change: (update) => {
        state = { ...state, ...update(state) };
      },
    });
    const send = (userId: string) =>
      client.send(conversation, userId, "c", { t: "text", text: "a" }).catch(() => {});
    client.sync(TALK, [ME], ME);
    await vi.waitFor(() => expect(state.status[TALK]).toBe("failed"));
    fail = false;
    await send(ME);
    await send(ME);
    expect(opened.map((o) => o.userId)).toEqual([ME]);
    const close = vi.spyOn(opened[0]?.talks as SecretTalks, "close");
    await send("another");
    expect(opened.map((o) => o.userId)).toEqual([ME, "another"]);
    expect(close).toHaveBeenCalled();
    vi.restoreAllMocks();
  });

  it("does not load for a message of a talk nobody opened, but does to drop an unsent one", async () => {
    const open = vi.fn(async () => setUp().talks);
    const client = new SecretClient({ open, change: () => {} });
    client.messageChanged(create(chat.MessageSchema, { id: "m", conversationId: TALK }), ME);
    client.resynchronize();
    expect(open).not.toHaveBeenCalled();
    client.messageChanged(
      create(chat.MessageSchema, { id: "m", conversationId: TALK, deleted: true }),
      ME,
    );
    expect(open).toHaveBeenCalledTimes(1);
  });
});
