import type { QueryClient } from "@tanstack/query-core";
import type { chat } from "@tokuly/api";
import { type ClientSource, journal, startingFrom } from "../query";
import { findInLists, type ListPage, putAnswer } from "./conversation-cache";
import { chatKeys, type ListFilter } from "./keys";
import { LIST_FILTERS } from "./list-filters";
import { type LiveActions, noteDetails } from "./live";
import { noting } from "./unread";

/**
 * What every app reads of conversations wherever it is open, and how: the lists, and one of them. What
 * only the pages of a conversation read is in `./contents`.
 */

export type Conversations = ClientSource<typeof chat.ConversationService>;

interface Read {
  pageParam: string;
  signal?: AbortSignal;
}

const LIST_PAGE = 30;

/** One of the conversation lists, paged; kept current by the realtime events. */
export const conversationListQuery = (
  queryClient: QueryClient,
  client: Conversations,
  filter: ListFilter,
) => ({
  queryKey: chatKeys.list(filter),
  queryFn: async ({ pageParam, signal }: Read): Promise<ListPage> => {
    const response = await noting(
      queryClient,
      () =>
        client().listConversations(
          { filter: LIST_FILTERS[filter], page: { cursor: pageParam, limit: LIST_PAGE } },
          { signal },
        ),
      ({ conversations }) => ({ conversations }),
    );
    return { conversations: response.conversations, nextCursor: response.page?.nextCursor ?? "" };
  },
  initialPageParam: "",
  getNextPageParam: (last: ListPage) => last.nextCursor || undefined,
  staleTime: Number.POSITIVE_INFINITY,
  // A conversation removed, or a message pushed, while a page was on its way stays so.
  persister: journal,
});

/**
 * Reads one conversation with its extras (read cursors, who is here, the POV
 * request, the call) and stores it everywhere it is held, with what was
 * pushed while it was on its way (`putAnswer`).
 */
export async function fetchConversation(
  queryClient: QueryClient,
  client: Conversations,
  live: LiveActions,
  id: string,
  signal?: AbortSignal,
): Promise<chat.Conversation> {
  const askedAt = Date.now();
  const response = await putAnswer(queryClient, id, () =>
    client().getConversation({ conversationId: id }, { signal }),
  );
  noteDetails(live, response, askedAt);
  return response.conversation!;
}

/** One conversation for the screen that has it open: its row in a list draws at once, the answer refreshes it. */
export const conversationQuery = (
  queryClient: QueryClient,
  client: Conversations,
  live: LiveActions,
  id: string,
) => ({
  queryKey: chatKeys.conversation(id),
  queryFn: ({ signal }: { signal?: AbortSignal }) =>
    fetchConversation(queryClient, client, live, id, signal),
  ...startingFrom(() => findInLists(queryClient, id)),
  staleTime: 60_000,
  persister: journal,
});
