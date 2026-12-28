import { type QueryClient, queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import {
  MessagePager,
  type Position,
  readTimeline,
  markRead as sharedMarkRead,
  setMarkedUnread as sharedSetMarkedUnread,
  toggleReaction as sharedToggleReaction,
  storeAnswer,
  storeCreated as storeCreatedIn,
} from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { journal } from "@tokuly/core/query";
import type { Payload } from "@tokuly/secret-talk/payload";
import { loadNow } from "#/lib/load-module";
import { say } from "#/lib/say";
import { assistClient, chatKeys, conversationClient, messageClient } from "./api";
import { readConversation } from "./conversations";
import { useLive } from "./live";

/**
 * Messages in the web app's query cache: the hooks and requests that load and
 * change them. The cache edits are `@tokuly/core/chat`, re-exported here for
 * the folder.
 */
export { readTimeline, storeReaction, storeUpdated } from "@tokuly/core/chat";

/** Messages fetched per request. */
const PAGE = 40;

async function fetchPage(
  conversationId: string,
  position: Position,
  signal?: AbortSignal,
  limit = PAGE,
): Promise<chat.ListMessagesResponse> {
  const response = await messageClient().listMessages(
    { conversationId, limit, position },
    { signal },
  );
  useLive.getState().setCursors(conversationId, response.readCursors);
  return response;
}

/** How the timelines are paged (`MessagePager` in `@tokuly/core/chat`). */
export const pager = new MessagePager(fetchPage);

/**
 * The messages of a conversation. The first load opens on `around` when
 * given (a search hit, a notification), else on the first unread message,
 * else at the newest. After that the timeline is kept current by the realtime
 * events and grown by `loadOlder` / `loadNewer`; one kept on the device, or from
 * before the connection dropped, is read again when it is shown.
 */
export function timelineQuery(conversationId: string, around?: string) {
  return queryOptions({
    queryKey: chatKeys.timeline(conversationId),
    queryFn: ({ client, signal }) =>
      pager.first(conversationId, around, signal, readTimeline(client, conversationId)),
    staleTime: Number.POSITIVE_INFINITY,
    // An edit, an unsend or a new message pushed while the first page was on its way stays.
    persister: journal,
  });
}

export function useTimeline(conversationId: string, around?: string) {
  return useQuery(timelineQuery(conversationId, around));
}

export const loadOlder = (queryClient: QueryClient, conversationId: string) =>
  pager.loadOlder(queryClient, conversationId);
export const loadNewer = (queryClient: QueryClient, conversationId: string) =>
  pager.loadNewer(queryClient, conversationId);
export const catchUp = (queryClient: QueryClient, conversationId: string) =>
  pager.catchUp(queryClient, conversationId);
export const showNewest = (queryClient: QueryClient, conversationId: string) =>
  pager.showNewest(queryClient, conversationId);
export const showMessage = (queryClient: QueryClient, conversationId: string, messageId: string) =>
  pager.showMessage(queryClient, conversationId, messageId);

/**
 * Stores a message that was just created — one this client sent (from the
 * response) or one announced by an event — and fetches what was missed
 * before it. Returns false when the client does not know the conversation yet.
 */
export function storeCreated(queryClient: QueryClient, message: chat.Message): boolean {
  const stored = storeCreatedIn(queryClient, message);
  if (stored.missed) void catchUp(queryClient, message.conversationId);
  return stored.known;
}

/** Marks the conversation read: everything, or up to `messageId`. */
export const markRead = (queryClient: QueryClient, conversationId: string, messageId?: string) =>
  sharedMarkRead(queryClient, conversationClient, conversationId, messageId);

/** Puts the viewer's own unread mark on the conversation. */
export const markUnread = (queryClient: QueryClient, conversationId: string) =>
  sharedSetMarkedUnread(queryClient, conversationClient, conversationId, true);

/** Adds or removes the viewer's reaction, showing it at once and settling on the server's answer. */
export const toggleReaction = (queryClient: QueryClient, message: chat.Message, emoji: string) =>
  sharedToggleReaction(queryClient, messageClient, message, emoji);

/**
 * Changes a secret talk's message: the change is a message of its own, sent
 * encrypted, which the devices fold into the one it changes.
 */
async function changeSecret(queryClient: QueryClient, message: chat.Message, payload: Payload) {
  const talk = await loadNow(() => import("./secret/talk"));
  const conversation = readConversation(queryClient, message.conversationId);
  const myId = talk.currentUserId();
  if (!conversation || !myId) throw new Error("the conversation is not loaded");
  storeCreated(
    queryClient,
    await talk.secretTalks.send(conversation, myId, crypto.randomUUID(), payload),
  );
}

/** Query-client bound helpers for components. */
export function useMessageActions() {
  const queryClient = useQueryClient();
  return {
    edit: (message: chat.Message, text: string) =>
      message.encrypted
        ? changeSecret(queryClient, message, { t: "edit", target: message.id, text })
        : storeAnswer(queryClient, message.conversationId, () =>
            messageClient().editMessage({ messageId: message.id, text }),
          ),
    remove: async (message: chat.Message) => {
      await storeAnswer(queryClient, message.conversationId, () =>
        messageClient().deleteMessage({ messageId: message.id }),
      );
      if (message.encrypted)
        void loadNow(() => import("./secret/talk"))
          .then((talk) => {
            const myId = talk.currentUserId();
            if (myId) talk.secretTalks.messageChanged({ ...message, deleted: true }, myId);
          })
          .catch(() => {});
    },
    pin: async (message: chat.Message, pinned: boolean) => {
      await storeAnswer<{ message?: chat.Message }>(queryClient, message.conversationId, () =>
        pinned
          ? messageClient().pinMessage({ messageId: message.id })
          : messageClient().unpinMessage({ messageId: message.id }),
      );
      void queryClient.invalidateQueries({ queryKey: chatKeys.pinned(message.conversationId) });
      say(CHAT_ANSWERS, pinned ? "toast.pinned" : "toast.unpinned");
    },
    /** Ends an answer of Tokuly Bot the viewer asked for; what was written stays. */
    stopAnswer: (message: chat.Message) =>
      storeAnswer(queryClient, message.conversationId, () =>
        assistClient().stopBotAnswer({ messageId: message.id }),
      ),
    react: (message: chat.Message, emoji: string) =>
      message.encrypted
        ? changeSecret(queryClient, message, {
            t: "react",
            target: message.id,
            emoji,
            add: !message.reactions.some(
              (reaction) => reaction.emoji === emoji && reaction.reactedByMe,
            ),
          })
        : toggleReaction(queryClient, message, emoji),
  };
}
