import {
  infiniteQueryOptions,
  type QueryClient,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import {
  findInLists,
  type ListPage,
  NO_UNREAD,
  noting,
  opened,
  putAnswer,
  type UnreadIn,
  type UnreadTotals,
  unreadOf,
  unreadQuery,
  unreadTotals,
} from "@tokuly/core/chat";
import { journal } from "@tokuly/core/query";
import { useEffect, useRef } from "react";
import { chatKeys, conversationClient, LIST_FILTERS, type ListFilter } from "./api";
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

const PAGE_SIZE = 30;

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

/** One of the conversation lists, paged; kept current by the realtime events. */
export function conversationListQuery(queryClient: QueryClient, filter: ListFilter) {
  return infiniteQueryOptions({
    queryKey: chatKeys.list(filter),
    queryFn: async ({ pageParam, signal }): Promise<ListPage> => {
      const response = await noting(
        queryClient,
        () =>
          conversationClient().listConversations(
            { filter: LIST_FILTERS[filter], page: { cursor: pageParam, limit: PAGE_SIZE } },
            { signal },
          ),
        ({ conversations }) => ({ conversations }),
      );
      return { conversations: response.conversations, nextCursor: response.page?.nextCursor ?? "" };
    },
    initialPageParam: "",
    getNextPageParam: (last) => last.nextCursor || undefined,
    staleTime: Number.POSITIVE_INFINITY,
    // A conversation removed, or a message pushed, while a page was on its way stays so.
    persister: journal,
  });
}

export function useConversationList(filter: ListFilter) {
  return useInfiniteQuery(conversationListQuery(useQueryClient(), filter));
}

/** What opening a conversation tells us beyond the conversation itself goes to the live store. */
function noteDetails(response: chat.GetConversationResponse, askedAt: number): void {
  const conversation = response.conversation;
  if (!conversation) return;
  const live = useLive.getState();
  live.setCursors(conversation.id, response.readCursors);
  // The answer describes the moment it was asked for: events that arrived since then are newer.
  live.setPresent(conversation.id, response.presentUserIds, askedAt);
  live.setOpenPov(conversation.id, response.openPovRequest, askedAt);
  if (response.activeCall) live.setCall(response.activeCall);
}

/**
 * Fetches one conversation with its extras and stores it everywhere it is
 * held, with what was pushed while it was on its way (`putAnswer`).
 */
export async function fetchConversation(
  queryClient: QueryClient,
  id: string,
  signal?: AbortSignal,
): Promise<chat.Conversation> {
  const askedAt = Date.now();
  const response = await putAnswer(queryClient, id, () =>
    conversationClient().getConversation({ conversationId: id }, { signal }),
  );
  noteDetails(response, askedAt);
  return response.conversation!;
}

/**
 * One conversation, for the screen that has it open: served from the cache
 * (a list row is enough to start drawing) and refreshed with its extras.
 */
export function useConversation(id: string) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: chatKeys.conversation(id),
    queryFn: ({ signal }) => fetchConversation(queryClient, id, signal),
    // A row from the list is enough to start drawing; the answer adds read cursors, presence, POV and call.
    placeholderData: () => findInLists(queryClient, id),
    staleTime: 60_000,
    persister: journal,
  });
}
