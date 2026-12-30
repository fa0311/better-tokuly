import type { QueryClient } from "@tanstack/query-core";
import { chat } from "@tokuly/api";
import { pushTo, reread } from "../query";
import {
  dropConversation,
  patchConversation,
  putConversation,
  readConversation,
} from "./conversation-cache";
import { chatKeys } from "./keys";
import {
  storeCreated,
  storeGrown,
  storePoll,
  storeReaction,
  storeRead,
  storeUpdated,
} from "./message-cache";
import { countsAsUnread, laterSeq, mentionsUser } from "./model";
import type { MessagePager } from "./pager";
import { personId } from "./person";
import { keepPersonas, personasOf } from "./personas";
import { viewerIdIn } from "./shown";
import type { Timeline } from "./timeline";
import { pushArrival, pushReadState, pushUnsent } from "./unread";

/**
 * Realtime chat events applied to the query cache: the lists, the open
 * conversations, their timelines and what is unread. What an event says
 * that is not cached (who is typing, read cursors, calls, the app's own
 * outgoing messages) is for the app to keep, next to calling this.
 */

/** Who is looking: their account (who they are in a conversation is `viewerIdIn`'s to say). */
export interface EventContext {
  myId: string;
}

/** The app's pieces the cache edits need. */
export interface ChatSync {
  pager: MessagePager;
  /** Fetches one conversation (with whatever extras the app keeps) and stores it. */
  fetchConversation(queryClient: QueryClient, conversationId: string): Promise<unknown>;
  /** `messagesExpired` of `./disappeared`: an app may load that module only when it is needed. */
  messagesExpired(queryClient: QueryClient, event: chat.MessagesExpired): void;
}

/** Fetches a conversation the client does not hold (a new one, or one that was hidden). */
function learn(queryClient: QueryClient, sync: ChatSync, conversationId: string): void {
  void sync.fetchConversation(queryClient, conversationId).catch(() => {});
}

function onCreated(
  queryClient: QueryClient,
  message: chat.Message,
  context: EventContext,
  sync: ChatSync,
): void {
  const before = readConversation(queryClient, message.conversationId);
  const myId = viewerIdIn(before, context.myId);
  const mine = personId(message.sender) === myId;
  if (!before) {
    learn(queryClient, sync, message.conversationId);
    return;
  }
  const stored = storeCreated(queryClient, message);
  if (stored.missed) void sync.pager.catchUp(queryClient, message.conversationId).catch(() => {});
  if (message.kind === chat.MessageKind.SYSTEM)
    void queryClient.invalidateQueries({ queryKey: chatKeys.members(message.conversationId) });

  if (!mine && !countsAsUnread(message)) return;
  pushArrival(queryClient, before, {
    seq: message.seq,
    mine,
    mention: !mine && mentionsUser(message, myId),
  });
  // A hidden conversation comes back with its next message; where it lands is the server's call.
  if (!mine && before.viewer?.hidden) learn(queryClient, sync, message.conversationId);
}

function onUpdated(queryClient: QueryClient, event: chat.MessageUpdated): void {
  const message = event.message;
  if (!message) return;
  storeUpdated(queryClient, message, true);
  switch (event.reason) {
    case chat.MessageUpdateReason.PINNED:
    case chat.MessageUpdateReason.UNPINNED:
    case chat.MessageUpdateReason.DELETED:
      if (event.reason === chat.MessageUpdateReason.DELETED) pushUnsent(queryClient, message);
      void queryClient.invalidateQueries({ queryKey: chatKeys.pinned(message.conversationId) });
      break;
    default:
      break;
  }
}

function onConversationUpdated(
  queryClient: QueryClient,
  incoming: chat.Conversation,
  sync: ChatSync,
): void {
  const held = readConversation(queryClient, incoming.id);
  if (incoming.viewer) {
    // Built for this person: the whole truth, including their own state and the preview.
    putConversation(queryClient, incoming);
    if (!held) void sync.fetchConversation(queryClient, incoming.id).catch(() => {});
  } else if (held) {
    // Shared fields only: the person's own state and the preview stay as each copy has them.
    patchConversation(queryClient, incoming.id, (copy) => ({
      ...incoming,
      viewer: copy.viewer,
      lastMessage: copy.lastMessage,
      lastSeq: laterSeq(copy.lastSeq, incoming.lastSeq),
    }));
  } else {
    learn(queryClient, sync, incoming.id);
    return;
  }
  if (held && held.memberCount !== incoming.memberCount)
    void queryClient.invalidateQueries({ queryKey: chatKeys.members(incoming.id) });
}

function onCall(queryClient: QueryClient, call: chat.Call): void {
  const ended = call.state === chat.CallState.ENDED;
  patchConversation(queryClient, call.conversationId, (conversation) => {
    const activeCallId = ended
      ? conversation.activeCallId === call.id
        ? ""
        : conversation.activeCallId
      : call.id;
    return activeCallId === conversation.activeCallId
      ? conversation
      : { ...conversation, activeCallId };
  });
  if (ended) void queryClient.invalidateQueries({ queryKey: ["chat", "calls"] });
}

/** Applies one pushed `ChatEvent` to everything the query cache holds. */
export function applyChatEvent(
  queryClient: QueryClient,
  event: chat.ChatEvent["event"],
  context: EventContext,
  sync: ChatSync,
): void {
  // Before the rows that name them, so that no row is drawn without its look.
  keepPersonas(queryClient, personasOf(event));
  switch (event.case) {
    case "messageCreated":
      if (event.value.message) onCreated(queryClient, event.value.message, context, sync);
      break;
    case "messageUpdated":
      onUpdated(queryClient, event.value);
      break;
    case "answerGrew":
      storeGrown(queryClient, event.value);
      break;
    case "reactionChanged":
      storeReaction(queryClient, event.value.conversationId, event.value.messageId, {
        emoji: event.value.emoji,
        added: event.value.added,
        count: event.value.count,
        byMe:
          event.value.userId ===
          viewerIdIn(readConversation(queryClient, event.value.conversationId), context.myId),
      });
      void queryClient.invalidateQueries({
        queryKey: ["chat", "reactions", event.value.messageId],
      });
      break;
    case "pollChanged":
      storePoll(queryClient, event.value.conversationId, event.value);
      break;
    case "readReceipt":
      // Somebody of an anonymous group, not told who; named readers are the app's to keep.
      if (!event.value.userId) storeRead(queryClient, event.value, context.myId);
      break;
    case "messagesExpired":
      sync.messagesExpired(queryClient, event.value);
      break;
    case "readState":
      if (event.value.state) pushReadState(queryClient, event.value.state);
      break;
    case "conversationUpdated":
      if (event.value.conversation)
        onConversationUpdated(queryClient, event.value.conversation, sync);
      break;
    case "conversationRemoved":
      dropConversation(queryClient, event.value.conversationId);
      break;
    case "groupInvitation": {
      const { conversationId, invitation } = event.value;
      pushTo<chat.GroupInvitation[]>(queryClient, chatKeys.invitations, (held) => [
        ...(invitation ? [invitation] : []),
        ...held.filter((other) => other.conversationId !== conversationId),
      ]);
      break;
    }
    case "invitedToGroup":
      void reread(queryClient, [chatKeys.invited(event.value.conversationId)]);
      break;
    case "call":
      if (event.value.call) onCall(queryClient, event.value.call);
      break;
    default:
      break;
  }
}

/**
 * On every Welcome of the realtime connection, the first one too: events may
 * have been missed, so the lists, the counts and how the personas held look are read again (a first load in
 * flight is replaced), the timelines on screen read their newest messages
 * again (`MessagePager.refresh`) and the others are read again when opened
 * (`MessagePager.first`): until then they are what was last seen, which the
 * device keeps (`../query/persist`). One left in the middle of the history is
 * forgotten.
 */
export function resynchronize(queryClient: QueryClient, sync: ChatSync): Promise<void> {
  const listsRead = reread(queryClient, [
    chatKeys.lists,
    chatKeys.unread,
    chatKeys.conversations,
    chatKeys.personaStores,
    chatKeys.invitations,
    chatKeys.everyInvited,
  ]);
  for (const query of queryClient.getQueryCache().findAll({ queryKey: chatKeys.timelines })) {
    const conversationId = query.queryKey[2] as string;
    const timeline = query.state.data as Timeline | undefined;
    if (query.getObserversCount() > 0 && timeline && !timeline.hasNewer)
      void sync.pager.refresh(queryClient, conversationId).catch(() => {});
    else if (query.getObserversCount() > 0) continue;
    else if (!timeline || timeline.hasNewer)
      queryClient.removeQueries({ queryKey: query.queryKey, exact: true });
    else
      void queryClient.invalidateQueries({
        queryKey: query.queryKey,
        exact: true,
        refetchType: "none",
      });
  }
  return listsRead;
}
