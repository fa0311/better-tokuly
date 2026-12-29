import {
  type QueryClient,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import {
  conversationListQuery,
  conversationQuery,
  NO_UNREAD,
  opened,
  fetchConversation as sharedFetchConversation,
  type UnreadIn,
  type UnreadTotals,
  unreadOf,
  unreadQuery,
  unreadTotals,
} from "@tokuly/core/chat";
import { useEffect, useRef } from "react";
import { conversationClient, type ListFilter } from "./api";
import { useLive } from "./live";

/**
 * Conversations in the web app's query cache: the hooks that load them and the
 * read states. The cache edits themselves are
 * `@tokuly/core/chat` (`putConversation`, `patchConversation`, `putAnswer`, …),
 * re-exported here for the folder.
 */
export {
  dropConversation,
  type ListPage,
  listAfter,
  NO_UNREAD,
  patchConversation,
  putAnswer,
  putConversation,
  readConversation,
} from "@tokuly/core/chat";

/** The unread totals: worked out from the read states held, without the conversations being read on screen. */
export function useUnread(): UnreadTotals {
  const readingIds = useLive((state) => state.readingIds);
  const { data } = useQuery({
    ...unreadQuery(useQueryClient(), conversationClient),
    select: (unread) => unreadTotals(unread, readingIds),
  });
  return data ?? NO_UNREAD;
}

/** What is unread in one conversation, from the same read states as the totals. */
export function useUnreadOf(conversation: chat.Conversation | undefined): UnreadIn {
  const reading = useLive((state) => state.readingIds.includes(conversation?.id ?? ""));
  const { data } = useQuery({
    ...unreadQuery(useQueryClient(), conversationClient),
    select: (unread) => unreadOf(unread, conversation, reading),
  });
  return data ?? unreadOf(undefined, conversation, reading);
}

/**
 * The viewer's own unread mark goes when the conversation comes on screen: once
 * each time, as soon as the read states are current. A mark put on it while it
 * is there stays until it is opened again.
 */
export function useOpened(conversationId: string, visible: boolean): void {
  const queryClient = useQueryClient();
  const { isSuccess, isStale } = useQuery(unreadQuery(queryClient, conversationClient));
  const current = isSuccess && !isStale;
  const done = useRef(false);
  useEffect(() => {
    if (!visible) done.current = false;
    else if (current && !done.current) {
      done.current = true;
      opened(queryClient, conversationClient, conversationId);
    }
  }, [visible, current, conversationId, queryClient]);
}

export function useConversationList(filter: ListFilter) {
  return useInfiniteQuery(conversationListQuery(useQueryClient(), conversationClient, filter));
}

/** Reads one conversation with its extras and stores it everywhere it is held. */
export const fetchConversation = (queryClient: QueryClient, id: string, signal?: AbortSignal) =>
  sharedFetchConversation(queryClient, conversationClient, useLive.getState(), id, signal);

/**
 * One conversation, for the screen that has it open: drawn from its row in
 * the lists at once, and refreshed with its extras (read cursors, presence, POV and call).
 */
export const useConversation = (id: string, enabled = true) =>
  useQuery({
    ...conversationQuery(useQueryClient(), conversationClient, useLive.getState(), id),
    enabled,
  });
