import type { QueryClient } from "@tanstack/query-core";
import type { chat } from "@tokuly/api";
import { pushTo } from "../query";
import { patchConversation, readConversation } from "./conversation-cache";
import type { ChatSync } from "./events";
import {
  conversationWithout,
  goneAt,
  heldWithout,
  holdsMessages,
  type IsGone,
  nextGone,
} from "./expiry";
import { chatKeys } from "./keys";
import type { Timeline } from "./timeline";

/**
 * The cache kept free of messages that disappeared. An entry of its own
 * (`@tokuly/core/chat/disappeared`): the web loads it after the page is up.
 */

/** What this module needs of an app's [`ChatSync`]. */
type Fetch = Pick<ChatSync, "fetchConversation">;

/** Timers count no further than this (2^31 - 1 ms). */
const LONGEST_WAIT_MS = 2_147_483_647;

/** Takes what is gone out of one query, now and in its reads in flight. */
function clear(queryClient: QueryClient, key: readonly unknown[], gone: IsGone): void {
  pushTo<object>(queryClient, key, (data) => heldWithout(key, data, gone) as object);
}

/**
 * Takes what is gone out of everything held. A preview gives way to the
 * newest message of the conversation's window where that is held up to its
 * end. Returns the messages whose conversations have to be read for theirs:
 * by message, the conversation.
 */
function clearGone(queryClient: QueryClient, gone: IsGone): Map<string, string> {
  const unknown = new Map<string, string>();
  const queries = queryClient
    .getQueryCache()
    .findAll({ queryKey: chatKeys.all, predicate: ({ queryKey }) => holdsMessages(queryKey) });
  const previews = new Map<string, chat.Message>();
  const note = (conversation: chat.Conversation | undefined) => {
    const preview = conversation?.lastMessage;
    if (conversation && preview && gone(preview)) previews.set(conversation.id, preview);
  };
  for (const { queryKey, state } of queries) {
    if (queryKey[1] === "conversation") note(state.data as chat.Conversation | undefined);
    else if (queryKey[1] === "list") {
      const data = state.data as { pages: { conversations: chat.Conversation[] }[] } | undefined;
      for (const page of data?.pages ?? []) page.conversations.forEach(note);
    } else clear(queryClient, queryKey, gone);
  }
  for (const [conversationId, preview] of previews) {
    const timeline = queryClient.getQueryData<Timeline>(chatKeys.timeline(conversationId));
    const newest = timeline?.hasNewer ? undefined : timeline?.messages.at(-1);
    if (!newest) unknown.set(preview.id, conversationId);
    patchConversation(queryClient, conversationId, (held) =>
      conversationWithout(held, gone, newest),
    );
  }
  return unknown;
}

function read(queryClient: QueryClient, sync: Fetch, conversationId: string): void {
  void sync.fetchConversation(queryClient, conversationId).catch(() => {});
}

/** The server says that these messages disappeared, whatever this device's clock says. */
export function messagesExpired(
  queryClient: QueryClient,
  event: chat.MessagesExpired,
  sync: Fetch,
): void {
  const { conversationId } = event;
  clearGone(queryClient, goneAt(Number.NEGATIVE_INFINITY, new Set(event.messageIds)));
  // Without a preview: taken away just now, or by the clock while the server still had the message.
  const held = readConversation(queryClient, conversationId);
  if (held && !held.lastMessage && held.lastSeq > 0n) read(queryClient, sync, conversationId);
}

/**
 * Keeps the cache free of messages whose time is over, by the clock of the
 * device and so also without a network: at the moment the first of what is
 * held goes, and at once for what was kept from an earlier run. Returns what
 * ends it.
 */
export function watchDisappearing(queryClient: QueryClient, sync: Fetch): () => void {
  const cache = queryClient.getQueryCache();
  /** Messages whose place in a preview was asked for: once, also where this clock runs ahead of the server's. */
  const asked = new Set<string>();
  let at = Number.POSITIVE_INFINITY;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const plan = (next: number) => {
    if (next >= at) return;
    clearTimeout(timer);
    at = next;
    timer = setTimeout(sweep, Math.min(Math.max(next - Date.now(), 0), LONGEST_WAIT_MS));
  };
  const planAll = () => {
    for (const { queryKey, state } of cache.findAll({ queryKey: chatKeys.all }))
      plan(nextGone(queryKey, state.data));
  };
  const sweep = () => {
    at = Number.POSITIVE_INFINITY;
    for (const [messageId, conversationId] of clearGone(queryClient, goneAt(Date.now()))) {
      if (asked.has(messageId)) continue;
      asked.add(messageId);
      read(queryClient, sync, conversationId);
    }
    planAll();
  };

  const unsubscribe = cache.subscribe((event) => {
    if (event.type !== "added" && !(event.type === "updated" && event.action.type === "success"))
      return;
    const { queryKey, state } = event.query;
    if (holdsMessages(queryKey)) plan(nextGone(queryKey, state.data));
  });
  planAll();
  return () => {
    unsubscribe();
    clearTimeout(timer);
  };
}
