import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { chat, create, fromDate, type MessageInitShape } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { make } from "../testing/make";
import { dropConversation, listAfter } from "./conversation-cache";
import { chatKeys } from "./keys";

function conversation(
  id: string,
  day: number,
  viewer: MessageInitShape<typeof chat.ViewerStateSchema> = {},
): chat.Conversation {
  return create(chat.ConversationSchema, {
    id,
    kind: chat.ConversationKind.GROUP,
    name: id,
    lastSeq: 1n,
    lastActivityAt: fromDate(new Date(2026, 10, day)),
    viewer: make(chat.ViewerStateSchema, { requestState: chat.RequestState.ACCEPTED }, viewer),
  });
}

const list = (conversations: chat.Conversation[], nextCursor = "") => ({
  pages: [{ conversations, nextCursor }],
  pageParams: [""],
});
const ids = (data: ReturnType<typeof list>) =>
  data.pages.flatMap((page) => page.conversations.map((item) => item.id));

describe("conversation lists", () => {
  it("moves a conversation with a new message to the top", () => {
    const data = list([conversation("a", 3), conversation("b", 2), conversation("c", 1)]);
    expect(ids(listAfter(data, "inbox", conversation("c", 4)))).toEqual(["c", "a", "b"]);
  });

  it("keeps pinned conversations above newer ones", () => {
    const data = list([conversation("pinned", 1, { pinned: true }), conversation("b", 2)]);
    expect(ids(listAfter(data, "inbox", conversation("new", 5)))).toEqual(["pinned", "new", "b"]);
  });

  it("takes a conversation out of the list it no longer belongs in", () => {
    const data = list([conversation("a", 3), conversation("b", 2)]);
    expect(ids(listAfter(data, "inbox", conversation("b", 2, { archived: true })))).toEqual(["a"]);
    expect(ids(listAfter(list([]), "archived", conversation("b", 2, { archived: true })))).toEqual([
      "b",
    ]);
  });

  it("leaves a conversation older than everything loaded to the pages still to come", () => {
    const data = list([conversation("a", 3), conversation("b", 2)], "more");
    expect(ids(listAfter(data, "inbox", conversation("ancient", 1)))).toEqual(["a", "b"]);
    // With nothing more to load, it belongs at the end.
    expect(
      ids(listAfter(list([conversation("a", 3)]), "inbox", conversation("ancient", 1))),
    ).toEqual(["a", "ancient"]);
  });

  it("changes nothing when nothing changed", () => {
    const a = conversation("a", 3);
    const data = list([a, conversation("b", 2)]);
    expect(listAfter(data, "inbox", a)).toBe(data);
  });
});

describe("a conversation that left the viewer's lists", () => {
  const gone = new Error("CONVERSATION_NOT_FOUND");

  it("is asked for again where it is open, so its screen says that it is gone", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const queryFn = vi.fn(async () => conversation("a", 1));
    const open = new QueryObserver(client, { queryKey: chatKeys.conversation("a"), queryFn });
    const stop = open.subscribe(() => {});
    await vi.waitFor(() => expect(open.getCurrentResult().data?.id).toBe("a"));
    queryFn.mockRejectedValue(gone);
    dropConversation(client, "a");
    await vi.waitFor(() => expect(open.getCurrentResult().error).toBe(gone));
    expect(open.getCurrentResult().data).toBeUndefined();
    stop();
  });

  it("is forgotten where nobody looks at it", () => {
    const client = new QueryClient();
    client.setQueryData(chatKeys.conversation("a"), conversation("a", 1));
    dropConversation(client, "a");
    expect(client.getQueryCache().getAll()).toEqual([]);
  });
});
