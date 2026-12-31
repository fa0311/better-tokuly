import { QueryClient } from "@tanstack/query-core";
import { chat, create } from "@tokuly/api";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { groupCalls } from "../spaces/group-calls";
import { conversationActions, MUTE_CHOICES } from "./actions";
import { type ListData, readConversation } from "./conversation-cache";
import { chatKeys } from "./keys";

const conversation = create(chat.ConversationSchema, {
  id: "c1",
  viewer: { requestState: chat.RequestState.ACCEPTED },
});
const answer = { conversation: { ...conversation, lastSeq: 9n } };

const service = {
  updatePreferences: vi.fn(async (_request: unknown) => answer),
  setDisappearing: vi.fn(async (_request: unknown) => answer),
  hideConversation: vi.fn(async (_request: unknown) => ({})),
  leaveConversation: vi.fn(async (_request: unknown) => ({})),
  closeGroup: vi.fn(async (_request: unknown) => ({})),
  respondToRequest: vi.fn(async (_request: unknown) => answer),
  withdrawRequest: vi.fn(async (_request: unknown) => ({})),
};
const said: string[] = [];
let queryClient: QueryClient;
let actions: ReturnType<typeof conversationActions>;

beforeEach(() => {
  vi.clearAllMocks();
  said.length = 0;
  queryClient = new QueryClient();
  queryClient.setQueryData<ListData>(chatKeys.list("inbox"), {
    pages: [{ conversations: [conversation], nextCursor: "" }],
    pageParams: [""],
  });
  actions = conversationActions({
    queryClient,
    client: () => service as never,
    group: groupCalls(queryClient, { group: () => service } as never),
    say: (key) => said.push(key),
    attempt: async (work, done) => {
      try {
        await work();
        done?.();
        return true;
      } catch {
        return false;
      }
    },
  });
});

const held = () => readConversation(queryClient, "c1");

describe("what is done with a conversation", () => {
  it("holds the server's answer and says what was done", async () => {
    expect(await actions.setPinned(conversation, true)).toBe(true);
    expect(service.updatePreferences).toHaveBeenCalledWith(
      expect.objectContaining({ conversationId: "c1", pinned: true }),
    );
    expect(held()?.lastSeq).toBe(9n);
    expect(said).toEqual(["toast.kept"]);
  });

  it("mutes for a while, or until it is unmuted", async () => {
    for (const { forMs } of MUTE_CHOICES) await actions.mute(conversation, forMs);
    const until = service.updatePreferences.mock.calls.map(
      ([request]) => (request as { mutedUntil?: unknown }).mutedUntil !== undefined,
    );
    expect(until).toEqual([true, true, true, false]);
  });

  it("changes nothing and says nothing of it when the server refuses", async () => {
    service.hideConversation.mockRejectedValueOnce(new Error("no"));
    expect(await actions.hide(conversation, false)).toBe(false);
    expect(held()?.id).toBe("c1");
    expect(said).toEqual([]);
  });

  it.each([
    ["leave", "common:people.left"],
    ["close", "group.closed"],
  ] as const)("takes a group out of the lists (%s)", async (way, says) => {
    await actions[way](conversation);
    expect(held()).toBeUndefined();
    expect(said).toEqual([says]);
  });

  it("keeps an accepted request and drops a declined one", async () => {
    await actions.respond(conversation, "accept");
    expect(held()?.lastSeq).toBe(9n);
    await actions.respond(conversation, "decline");
    expect(held()).toBeUndefined();
    expect(said).toEqual(["toast.requestAccepted", "toast.requestDeclined"]);
  });

  it("drops a request that was taken back", async () => {
    await actions.respond(conversation, "withdraw");
    expect(service.withdrawRequest).toHaveBeenCalledWith({ conversationId: conversation.id });
    expect(service.respondToRequest).not.toHaveBeenCalled();
    expect(held()).toBeUndefined();
    expect(said).toEqual(["toast.requestWithdrawn"]);
  });
});
