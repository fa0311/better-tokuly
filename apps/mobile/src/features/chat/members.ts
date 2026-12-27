import { useInfiniteQuery } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import { chatKeys, isSecret, personId } from "@tokuly/core/chat";
import { useMemo } from "react";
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

const NOBODY: chat.Person[] = [];

/**
 * Everybody in a secret talk, as far as they are known: a group brings its first few members, and who a
 * device or an answer belongs to may be any of them.
 */
export function useSecretPeople(conversation: chat.Conversation | undefined): chat.Person[] {
  const members = conversation?.members ?? NOBODY;
  const more = conversation && isSecret(conversation) && conversation.memberCount > members.length;
  const listed = useMembers(conversation?.id ?? "", Boolean(more)).data;
  return useMemo(() => {
    const all = (listed?.pages ?? []).flatMap((page) =>
      page.members.flatMap(({ user }) => user ?? []),
    );
    // Who came since that was read is among the first few, or in the next reading.
    return [...new Map([...all, ...members].map((person) => [personId(person), person])).values()];
  }, [listed, members]);
}
