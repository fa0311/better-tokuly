import type { QueryClient } from "@tanstack/query-core";
import { errorReason } from "@tokuly/api";
import { talkOf } from "../drafts/gone";
import type { ListData } from "./conversation-cache";
import { chatKeys, type ListFilter } from "./keys";
import type { Conversations } from "./queries";

const LISTS: ListFilter[] = ["inbox", "requests", "archived"];

/** The talks in the lists as they were just read; one that could not be read again says nothing. */
function listedNow(queryClient: QueryClient): Set<string> {
  const ids = new Set<string>();
  for (const filter of LISTS) {
    const state = queryClient.getQueryState<ListData>(chatKeys.list(filter));
    if (!state?.data || state.isInvalidated) continue;
    for (const page of state.data.pages) for (const { id } of page.conversations) ids.add(id);
  }
  return ids;
}

/**
 * Takes away the drafts of talks that ended while this client was away: `ConversationRemoved` is not
 * sent again. Called once the lists were read again (`resynchronize`). A talk with a draft that is in
 * none of them may only be hidden, empty or further down, so the server is asked, and only its "there
 * is no such talk for you" takes the words; no answer keeps them until the next connection.
 */
export async function dropEndedTalks(
  queryClient: QueryClient,
  client: Conversations,
  drafts: {
    keys: readonly string[];
    /** Whether the account they belong to is still the one signed in. */
    current(): boolean;
    drop(conversationId: string): void;
  },
): Promise<void> {
  const listed = listedNow(queryClient);
  const talks = new Set(drafts.keys.map(talkOf).filter((id) => id !== undefined));
  for (const conversationId of talks) {
    if (listed.has(conversationId)) continue;
    try {
      await client().getConversation({ conversationId });
    } catch (error) {
      if (errorReason(error) !== "CONVERSATION_NOT_FOUND") return;
      if (drafts.current()) drafts.drop(conversationId);
    }
    if (!drafts.current()) return;
  }
}
