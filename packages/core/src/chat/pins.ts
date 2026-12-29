import type { chat } from "@tokuly/api";
import { type ClientSource, nextCursor } from "../query";
import { chatKeys } from "./keys";

/** The pinned messages of a conversation, most recently pinned first: the list of them, and the bar over the talk. */
export const pinnedQuery = (
  client: ClientSource<typeof chat.MessageService>,
  conversationId: string,
) => ({
  queryKey: chatKeys.pinned(conversationId),
  queryFn: async ({ pageParam, signal }: { pageParam: string; signal: AbortSignal }) =>
    client().listPinnedMessages(
      { conversationId, page: { cursor: pageParam, limit: 30 } },
      { signal },
    ),
  initialPageParam: "",
  getNextPageParam: nextCursor,
});
