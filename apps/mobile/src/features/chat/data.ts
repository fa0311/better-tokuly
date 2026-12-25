import {
  type QueryClient,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { chat, groupInvites } from "@tokuly/api";
import type { Told } from "@tokuly/core/actions";
import {
  type ChatSync,
  capabilitiesOf,
  capabilitiesQuery,
  chatKeys,
  featureOf,
  findInLists,
  LIST_FILTERS,
  type ListFilter,
  type ListPage,
  MessagePager,
  NO_UNREAD,
  noting,
  type OptionalFeature,
  opened,
  personasQuery,
  putAnswer,
  readConversation,
  readTimeline,
  markRead as sharedMarkRead,
  setMarkedUnread as sharedSetMarkedUnread,
  toggleReaction as sharedToggleReaction,
  storeAnswer,
  storeCreated,
  type UnreadIn,
  type UnreadTotals,
  unreadOf,
  unreadQuery,
  unreadTotals,
  type Who,
  whoIs,
} from "@tokuly/core/chat";
import { messagesExpired } from "@tokuly/core/chat/disappeared";
import { journal, startingFrom } from "@tokuly/core/query";
import type { Payload } from "@tokuly/secret-talk/payload";
import { randomUUID } from "expo-crypto";
import { useEffect, useMemo, useRef } from "react";
import { useNewest } from "#/components/identity";
import { currentAccount } from "#/features/session/account";
import { api } from "#/lib/api";
import { useLive } from "./live";
import { secretTalks } from "./secret/talk";

export const conversationClient = () => api().service(chat.ConversationService);

/** Who the people of a conversation are now, for whatever draws or names one (`@tokuly/core/chat`). */
export function useWho(conversationId: string): Who {
  const { data } = useQuery(personasQuery(conversationClient, conversationId));
  const newest = useNewest();
  return useMemo(() => whoIs(data, newest), [data, newest]);
}
export const inviteClient = () => api().service(groupInvites.GroupInviteService);
export const messageClient = () => api().service(chat.MessageService);
export const callClient = () => api().service(chat.CallService);
export const povClient = () => api().service(chat.PovService);

/** Conversations per list page, messages per timeline page. */
const LIST_PAGE = 30;
const MESSAGE_PAGE = 40;

/**
 * Chat in the query cache. The rules (which list, what counts as unread,
 * how events change what is held, how timelines page) are
 * `@tokuly/core/chat`; this file is their wiring to the phone's API client
 * and live store.
 */

/** The timelines are paged through this; every page also brings the read cursors. */
export const pager = new MessagePager(
  async (conversationId, position, signal, limit = MESSAGE_PAGE) => {
    const response = await messageClient().listMessages(
      { conversationId, limit, position },
      { signal },
    );
    for (const cursor of response.readCursors)
      useLive.getState().moveCursor(conversationId, cursor.userId, cursor.readSeq);
    return response;
  },
);

/** Fetches one conversation and stores it everywhere it is held, with what was pushed meanwhile (`putAnswer`). */
export async function fetchConversation(
  queryClient: QueryClient,
  id: string,
  signal?: AbortSignal,
): Promise<chat.Conversation> {
  const askedAt = Date.now();
  const response = await putAnswer(queryClient, id, () =>
    conversationClient().getConversation({ conversationId: id }, { signal }),
  );
  for (const cursor of response.readCursors)
    useLive.getState().moveCursor(id, cursor.userId, cursor.readSeq);
  // The answer describes the moment it was asked for: events that arrived since then are newer.
  useLive.getState().setOpenPov(id, response.openPovRequest, askedAt);
  useLive.getState().setPresent(id, response.presentUserIds, askedAt);
  return response.conversation!;
}

export const chatSync: ChatSync = {
  pager,
  fetchConversation,
  messagesExpired: (queryClient, event) => messagesExpired(queryClient, event, chatSync),
};

export function useCapabilities() {
  return capabilitiesOf(useQuery(capabilitiesQuery(conversationClient)).data);
}

/**
 * What the control of an optional feature goes by. `reading`: the server is being asked for the
 * first time, and the control's room is kept, unseen; once a try has failed the feature is
 * `unknown`, and the control says so.
 */
export function useFeature(feature: OptionalFeature): { has: Told; reading: boolean } {
  const read = useQuery(capabilitiesQuery(conversationClient));
  return { has: featureOf(read.data, feature), reading: read.isLoading && read.failureCount === 0 };
}

/** The unread totals: worked out from the read states held, without the conversation being read on screen. */
export function useUnread(): UnreadTotals {
  // One screen at a time on a phone: at most one conversation is being read.
  const readingId = useLive((state) => state.readingId);
  const { data } = useQuery({
    ...unreadQuery(useQueryClient(), conversationClient),
    select: (unread) => unreadTotals(unread, readingId === null ? [] : [readingId]),
  });
  return data ?? NO_UNREAD;
}

/** What is unread in one conversation, from the same read states as the totals. */
export function useUnreadOf(conversation: chat.Conversation | null | undefined): UnreadIn {
  const reading = useLive((state) => state.readingId === conversation?.id);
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
export function useConversationList(filter: ListFilter, { enabled = true } = {}) {
  const queryClient = useQueryClient();
  return useInfiniteQuery({
    enabled,
    queryKey: chatKeys.list(filter),
    queryFn: async ({ pageParam, signal }): Promise<ListPage> => {
      const response = await noting(
        queryClient,
        () =>
          conversationClient().listConversations(
            { filter: LIST_FILTERS[filter], page: { cursor: pageParam, limit: LIST_PAGE } },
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

/** One conversation for the screen that has it open: a list row draws at once, the answer refreshes it. */
export function useConversation(id: string) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: chatKeys.conversation(id),
    queryFn: ({ signal }) => fetchConversation(queryClient, id, signal),
    ...startingFrom(() => findInLists(queryClient, id)),
    staleTime: 60_000,
    persister: journal,
  });
}

/**
 * A conversation's messages: opened around `around` (a notification) or the
 * first unread one, then grown by the pager and kept current by events.
 */
export function useTimeline(conversationId: string, around?: string) {
  return useQuery({
    queryKey: chatKeys.timeline(conversationId),
    queryFn: ({ client, signal }) =>
      pager.first(conversationId, around, signal, readTimeline(client, conversationId)),
    staleTime: Number.POSITIVE_INFINITY,
    // An edit, an unsend or a new message pushed while the first page was on its way stays.
    persister: journal,
  });
}

/** Marks the conversation read: everything, or up to `messageId`. */
export const markRead = (queryClient: QueryClient, conversationId: string, messageId?: string) =>
  sharedMarkRead(queryClient, conversationClient, conversationId, messageId);

/** Puts the viewer's own unread mark on the conversation. */
export const markUnread = (queryClient: QueryClient, conversationId: string) =>
  sharedSetMarkedUnread(queryClient, conversationClient, conversationId, true);

/**
 * Changes a secret talk's message: the change is a message of its own, sent encrypted, which the
 * devices fold into the one it changes.
 */
async function changeSecret(
  queryClient: QueryClient,
  message: chat.Message,
  payload: Payload,
): Promise<void> {
  const conversation = readConversation(queryClient, message.conversationId);
  const myId = currentAccount()?.userId;
  if (!conversation || !myId) throw new Error("the conversation is not loaded");
  storeCreated(queryClient, await secretTalks.send(conversation, myId, randomUUID(), payload));
}

/** Adds or removes the viewer's reaction, showing it at once and settling on the server's answer. */
export const toggleReaction = (queryClient: QueryClient, message: chat.Message, emoji: string) =>
  message.encrypted
    ? changeSecret(queryClient, message, {
        t: "react",
        target: message.id,
        emoji,
        add: !message.reactions.some((r) => r.emoji === emoji && r.reactedByMe),
      })
    : sharedToggleReaction(queryClient, messageClient, message, emoji);

export async function editMessage(
  queryClient: QueryClient,
  message: chat.Message,
  text: string,
): Promise<void> {
  if (message.encrypted)
    return changeSecret(queryClient, message, { t: "edit", target: message.id, text });
  await storeAnswer(queryClient, message.conversationId, () =>
    messageClient().editMessage({ messageId: message.id, text }),
  );
}

export async function deleteMessage(
  queryClient: QueryClient,
  message: chat.Message,
): Promise<void> {
  const myId = currentAccount()?.userId;
  await storeAnswer(queryClient, message.conversationId, () =>
    messageClient().deleteMessage({ messageId: message.id }),
  );
  if (message.encrypted && myId) secretTalks.messageChanged({ ...message, deleted: true }, myId);
}

/** Pins, mutes or archives a conversation for the viewer; the lists re-sort on the answer. */
export async function setPreferences(
  queryClient: QueryClient,
  conversationId: string,
  change: Pick<chat.UpdatePreferencesRequest, "pinned" | "muted" | "archived">,
): Promise<void> {
  await putAnswer(queryClient, conversationId, () =>
    conversationClient().updatePreferences({ conversationId, ...change }),
  );
}

/** Answers a message request (accept to reply, decline to drop it). */
export async function respondToRequest(
  queryClient: QueryClient,
  conversationId: string,
  accept: boolean,
): Promise<void> {
  await putAnswer(queryClient, conversationId, () =>
    conversationClient().respondToRequest({ conversationId, accept }),
  );
}

/** Pins or unpins a message for everyone in the conversation; the list of pins is read again. */
export async function pinMessage(
  queryClient: QueryClient,
  message: chat.Message,
  pinned: boolean,
): Promise<void> {
  await storeAnswer<{ message?: chat.Message }>(queryClient, message.conversationId, () =>
    pinned
      ? messageClient().pinMessage({ messageId: message.id })
      : messageClient().unpinMessage({ messageId: message.id }),
  );
  void queryClient.invalidateQueries({ queryKey: chatKeys.pinned(message.conversationId) });
}

/** Makes sure a message is in the timeline (a search hit, a pin): the window around it when it is not. */
export const showMessage = (queryClient: QueryClient, conversationId: string, messageId: string) =>
  pager.showMessage(queryClient, conversationId, messageId);
