import type { QueryClient } from "@tanstack/query-core";
import { type chat, fromDate } from "@tokuly/api";
import type { ClientSource } from "../query";
import type { ListFilter } from "./keys";
import type { LiveActions } from "./live";
import { compareConversations, isListed, listOf } from "./model";
import type { OutboxItems } from "./outbox";
import { type OutgoingMessage, unsentIn } from "./outgoing";
import { conversationQuery } from "./queries";

/**
 * A direct talk nobody has written in is in no list (`isListed`), so a first message that does not go out would show
 * in the talk alone. It gets its row from here for as long as the message is unsent.
 */

type Items = OutboxItems<OutgoingMessage>;

/** The talks with an unsent message that are not among the rows `listed`: to be looked at (`withUnsent`). */
export const unlistedUnsent = (items: Items, listed: readonly chat.Conversation[]): string[] =>
  Object.keys(items).filter(
    (id) => unsentIn(items[id] ?? []) && !listed.some((conversation) => conversation.id === id),
  );

/**
 * The rows of a list with those of `held` nobody has written in yet, each in the place it has once its first
 * message is out. One that was written in is further down the list, and keeps its place there.
 */
export function withUnsent(
  listed: chat.Conversation[],
  filter: ListFilter,
  held: readonly chat.Conversation[],
  items: Items,
): chat.Conversation[] {
  const added = held.flatMap((conversation) => {
    const [first] = items[conversation.id] ?? [];
    if (!first || isListed(conversation)) return [];
    const written = {
      ...conversation,
      lastSeq: 1n,
      lastActivityAt: fromDate(new Date(first.createdAt)),
    };
    return listOf(written) === filter ? [{ ...written, lastSeq: conversation.lastSeq }] : [];
  });
  return added.length > 0 ? [...listed, ...added].sort(compareConversations) : listed;
}

/** For `useQueries`: reads those talks and answers with the rows to show (`withUnsent`). */
export const listRowsQueries = (
  queryClient: QueryClient,
  client: ClientSource<typeof chat.ConversationService>,
  live: LiveActions,
  filter: ListFilter,
  listed: chat.Conversation[],
  items: Items,
) => ({
  queries: unlistedUnsent(items, listed).map((id) =>
    conversationQuery(queryClient, client, live, id),
  ),
  combine: (reads: readonly { data?: chat.Conversation }[]) =>
    withUnsent(
      listed,
      filter,
      reads.flatMap(({ data }) => data ?? []),
      items,
    ),
});
