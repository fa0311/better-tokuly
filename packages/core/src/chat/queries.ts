import type { QueryClient } from "@tanstack/query-core";
import { chat } from "@tokuly/api";
import { type ClientSource, journal, startingFrom } from "../query";
import { findInLists, type ListPage, putAnswer } from "./conversation-cache";
import { chatKeys, type ListFilter } from "./keys";
import { LIST_FILTERS } from "./list-filters";
import { type LiveActions, noteDetails } from "./live";
import { isSecret } from "./model";
import { personId } from "./person";
import { noting } from "./unread";

/** What every app reads of a conversation, and how: the lists, one of them, its members, what was shared in it. */

type Conversations = ClientSource<typeof chat.ConversationService>;

interface Read {
  pageParam: string;
  signal?: AbortSignal;
}

const LIST_PAGE = 30;
const MEMBER_PAGE = 100;
const MEDIA_PAGE = 30;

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

/** The members of a conversation (owner first, then admins, then by join time), paged. */
export const membersQuery = (client: Conversations, conversationId: string) => ({
  queryKey: chatKeys.members(conversationId),
  queryFn: ({ pageParam, signal }: Read) =>
    client().listMembers(
      { conversationId, page: { cursor: pageParam, limit: MEMBER_PAGE } },
      { signal },
    ),
  initialPageParam: "",
  getNextPageParam: (last: chat.ListMembersResponse) => last.page?.nextCursor || undefined,
});

/** Whether a secret talk has more people than it brings along, so that they are to be read (`membersQuery`). */
export const hasMoreMembers = (conversation: chat.Conversation | undefined): boolean =>
  conversation !== undefined &&
  isSecret(conversation) &&
  conversation.memberCount > conversation.members.length;

/**
 * Everybody in a secret talk, as far as they are known: a group brings its first few members, and who a
 * device or an answer belongs to may be any of them (`pages`, once they are read).
 */
export function everybodyIn(
  members: readonly chat.Person[],
  pages: readonly chat.ListMembersResponse[] | undefined,
): chat.Person[] {
  const listed = (pages ?? []).flatMap((page) => page.members.flatMap(({ user }) => user ?? []));
  // Who came since that was read is among the first few, or in the next reading.
  return [...new Map([...listed, ...members].map((person) => [personId(person), person])).values()];
}

/** The lists what was shared in a conversation is in. */
export type MediaTab = "visual" | "audio" | "files";

export const MEDIA_TABS: readonly MediaTab[] = ["visual", "audio", "files"];

const MEDIA_FILTER: Record<MediaTab, chat.SharedMediaFilter> = {
  visual: chat.SharedMediaFilter.VISUAL,
  audio: chat.SharedMediaFilter.AUDIO,
  files: chat.SharedMediaFilter.FILES,
};

/** What was shared in a conversation: photos and videos, voice messages, or files, newest first, paged. */
export const sharedMediaQuery = (
  client: ClientSource<typeof chat.MessageService>,
  conversationId: string,
  tab: MediaTab,
) => ({
  queryKey: chatKeys.media(conversationId, MEDIA_FILTER[tab]),
  queryFn: ({ pageParam, signal }: Read) =>
    client().listSharedMedia(
      { conversationId, filter: MEDIA_FILTER[tab], page: { cursor: pageParam, limit: MEDIA_PAGE } },
      { signal },
    ),
  initialPageParam: "",
  getNextPageParam: (last: chat.ListSharedMediaResponse) => last.page?.nextCursor || undefined,
});
