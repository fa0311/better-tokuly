import { useInfiniteQuery } from "@tanstack/react-query";
import { chatKeys } from "@tokuly/core/chat";
import { conversationClient } from "./data";

/** The members of a conversation (owner first, then admins, then by join time), paged. */
export function useMembers(conversationId: string, enabled = true) {
  return useInfiniteQuery({
    queryKey: chatKeys.members(conversationId),
    queryFn: ({ pageParam, signal }) =>
      conversationClient().listMembers(
        { conversationId, page: { cursor: pageParam, limit: 100 } },
        { signal },
      ),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
    enabled,
  });
}
