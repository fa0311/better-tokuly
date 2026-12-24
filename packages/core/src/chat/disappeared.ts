import type { QueryClient } from "@tanstack/query-core";
import { type chat, toMillis } from "@tokuly/api";
import { pushTo } from "../query";
import { onClockCorrected, serverNow } from "../server/clock";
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

/** And to read again what a wrong clock had taken away. */
type Again = Pick<ChatSync, "fetchConversation" | "pager">;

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

/**
 * This device's clock ran ahead and took messages away that are still there:
 * whatever holds messages is read again, the window on screen in place.
 */
function readAgain(queryClient: QueryClient, sync: Again): void {
  void queryClient.invalidateQueries({
    queryKey: chatKeys.all,
    predicate: ({ queryKey }) => holdsMessages(queryKey) && queryKey[1] !== "timeline",
  });
  for (const query of queryClient.getQueryCache().findAll({ queryKey: chatKeys.timelines })) {
    if (query.getObserversCount() === 0)
      queryClient.removeQueries({ queryKey: query.queryKey, exact: true });
    else void sync.pager.showNewest(queryClient, query.queryKey[2] as string).catch(() => {});
  }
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
 * Keeps the cache free of messages whose time is over, also without a network:
 * at the moment the first of what is held goes, and at once for what was kept
 * from an earlier run. It goes by the server's clock (`../server/clock`): where
 * this device's turns out to be behind, what is over goes as soon as that is
 * known; where it is ahead, what it took away too early comes back. Returns
 * what ends it.
 */
export function watchDisappearing(queryClient: QueryClient, sync: Again): () => void {
  const cache = queryClient.getQueryCache();
  /** Messages whose place in a preview was asked for: once, also where this clock is a little ahead. */
  const asked = new Set<string>();
  /** The latest end of what the clock took away. */
  let takenUntil = Number.NEGATIVE_INFINITY;
  let at = Number.POSITIVE_INFINITY;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const plan = (next: number) => {
    if (next >= at) return;
    clearTimeout(timer);
    at = next;
    timer = setTimeout(sweep, Math.min(Math.max(next - serverNow(), 0), LONGEST_WAIT_MS));
  };
  const planAll = () => {
    for (const { queryKey, state } of cache.findAll({ queryKey: chatKeys.all }))
      plan(nextGone(queryKey, state.data));
  };
  const sweep = () => {
    at = Number.POSITIVE_INFINITY;
    const over = goneAt(serverNow());
    const gone: IsGone = (item) => {
      const taken = over(item);
      if (taken && item.expiresAt) takenUntil = Math.max(takenUntil, toMillis(item.expiresAt));
      return taken;
    };
    for (const [messageId, conversationId] of clearGone(queryClient, gone)) {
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
  const unfollow = onClockCorrected(() => {
    if (takenUntil > serverNow()) {
      takenUntil = Number.NEGATIVE_INFINITY;
      asked.clear();
      readAgain(queryClient, sync);
    }
    clearTimeout(timer);
    sweep();
  });
  planAll();
  return () => {
    unsubscribe();
    unfollow();
    clearTimeout(timer);
  };
}
