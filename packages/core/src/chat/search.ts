import type { chat } from "@tokuly/api";
import type { ClientSource } from "../query";
import { chatKeys } from "./keys";

/**
 * The chat list's search over the messages of every conversation: the
 * request, what may be asked, and how its pages read as one list.
 */

/** Hits of one conversation the server counts up to: this many means "more than nine". */
const COUNTED_HITS = 10;

/**
 * Whether the words are enough to look for in every conversation: two
 * characters, or one that is a word by itself (an ideograph, an emoji). The
 * server refuses the rest (`QUERY_TOO_SHORT`, `SearchQuery::has_keys` in
 * `backend/crates/chat/src/content.rs`).
 */
export function canSearchAll(query: string): boolean {
  const [first, second] = [...query.trim()];
  if (first === undefined) return false;
  if (second !== undefined) return true;
  const code = first.codePointAt(0) ?? 0;
  const letter =
    code <= 0x7f || (code >= 0x3000 && code <= 0x30ff) || (code >= 0xff00 && code <= 0xffef);
  return !letter;
}

/** The conversations with a matching message, newest hit first (an infinite query). */
export const searchAllQuery = (
  client: ClientSource<typeof chat.MessageService>,
  query: string,
) => ({
  queryKey: chatKeys.searchAll(query),
  queryFn: ({ pageParam, signal }: { pageParam: string; signal?: AbortSignal }) =>
    client().searchAllMessages({ query, page: { cursor: pageParam } }, { signal }),
  initialPageParam: "",
  getNextPageParam: (last: chat.SearchAllMessagesResponse) => last.page?.nextCursor || undefined,
  enabled: canSearchAll(query),
});

/** What the pages found, each conversation once: a deleted message may bring one back further down. */
export function conversationHits(
  pages: chat.SearchAllMessagesResponse[] | undefined,
): (chat.ConversationHits & { conversation: chat.Conversation })[] {
  const seen = new Set<string>();
  const found: (chat.ConversationHits & { conversation: chat.Conversation })[] = [];
  for (const hits of (pages ?? []).flatMap((page) => page.conversations)) {
    const { conversation } = hits;
    if (!conversation || seen.has(conversation.id)) continue;
    seen.add(conversation.id);
    found.push({ ...hits, conversation });
  }
  return found;
}

/** How many messages of a conversation match, as it is written: "3", "9+". */
export const hitCount = (hits: chat.ConversationHits): string =>
  hits.count >= COUNTED_HITS ? `${COUNTED_HITS - 1}+` : String(hits.count);

/** Whether the conversation has more hits than the search shows of it. */
export const hasMoreHits = (hits: chat.ConversationHits): boolean =>
  hits.count > hits.messages.length;
