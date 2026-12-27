import type { QueryClient } from "@tanstack/react-query";
import { chat } from "@tokuly/api";
import * as sync from "@tokuly/core/chat";
import { personId, viewerIdIn } from "@tokuly/core/chat";
import { loadModule } from "#/lib/load-module";
import { chatKeys } from "./api";
import { callEnded } from "./calls/session";
import { fetchConversation, readConversation } from "./conversations";
import { useLive } from "./live";
import { pager } from "./messages";
import { settle } from "./outbox";

export type { EventContext } from "@tokuly/core/chat";

/** Loaded after the page is up: the first screen needs nothing of it. Returns what gives it up. */
const withDisappeared = (
  use: (disappeared: typeof import("@tokuly/core/chat/disappeared")) => void,
) => loadModule(() => import("@tokuly/core/chat/disappeared"), use);

/** What the cache edits of `@tokuly/core/chat` need from the web app. */
const chatSync: sync.ChatSync = {
  pager,
  fetchConversation,
  messagesExpired: (queryClient, event) =>
    withDisappeared((disappeared) => disappeared.messagesExpired(queryClient, event, chatSync)),
};

/** What an event says that is not cached: the live store, the outbox, the call in progress. */
function noteLive(
  queryClient: QueryClient,
  event: chat.ChatEvent["event"],
  context: sync.EventContext,
): void {
  const live = useLive.getState();
  switch (event.case) {
    case "messageCreated": {
      const message = event.value.message;
      if (!message) break;
      const conversation = readConversation(queryClient, message.conversationId);
      if (personId(message.sender) === viewerIdIn(conversation, context.myId) && message.clientId)
        settle(message.conversationId, message.clientId);
      if (message.kind === chat.MessageKind.POV_REQUEST)
        live.setOpenPov(message.conversationId, message.povRequest);
      if (message.encrypted) secretMessage(message, context.myId);
      break;
    }
    case "messageUpdated": {
      const message = event.value.message;
      if (event.value.reason === chat.MessageUpdateReason.POV && message?.povRequest)
        live.setOpenPov(message.conversationId, message.povRequest);
      // An unsent secret message comes back as a tombstone, without its ciphertext.
      if (message && (message.encrypted || message.kind === chat.MessageKind.ENCRYPTED))
        secretMessage(message, context.myId);
      break;
    }
    case "readReceipt":
      // Without a reader it is a count (an anonymous group), which the messages hold.
      if (event.value.userId)
        live.setCursor(event.value.conversationId, event.value.userId, event.value.readSeq);
      break;
    case "typing":
      live.setTyping(event.value.conversationId, event.value.userId, event.value.typing);
      break;
    case "presence":
      live.setPresent(event.value.conversationId, event.value.presentUserIds);
      break;
    case "call":
      if (event.value.call) live.setCall(event.value.call);
      break;
    default:
      break;
  }
}

/** Secret talks load with their first event (nothing of them is in every signed-in page). */
const secretTalk = (use: (talk: typeof import("./secret/talk")) => void) =>
  loadModule(() => import("./secret/talk"), use);

function secretMessage(message: chat.Message, myId: string): void {
  secretTalk((talk) => talk.secretTalks.messageChanged(message, myId));
}

/**
 * A secret talk's group changed (a device came or went, it was accepted): the
 * account's devices bring their keys up to date, adding new devices of the
 * group. Only talks this browser knows; the cryptography loads for them.
 */
function noteSecretTalk(queryClient: QueryClient, conversationId: string, myId: string): void {
  const conversation = readConversation(queryClient, conversationId);
  if (!conversation || conversation.viewer?.requestState !== chat.RequestState.ACCEPTED) return;
  secretTalk((talk) =>
    talk.secretTalks.sync(conversationId, talk.peopleOf(conversation), myId, "inTurn"),
  );
}

/** The person left a secret group or was removed: its keys leave this browser. */
function noteRemoved(queryClient: QueryClient, event: chat.ConversationRemoved, myId: string) {
  const conversation = readConversation(queryClient, event.conversationId);
  if (conversation && sync.isSecret(conversation) && sync.hasLeft(event))
    secretTalk((talk) => talk.secretTalks.left(conversation.id, myId));
}

/** Applies one pushed `ChatEvent` to everything the client holds. */
export function applyChatEvent(
  queryClient: QueryClient,
  event: chat.ChatEvent["event"],
  context: sync.EventContext,
): void {
  noteLive(queryClient, event, context);
  if (event.case === "secretTalk")
    noteSecretTalk(queryClient, event.value.conversationId, context.myId);
  if (event.case === "conversationRemoved") noteRemoved(queryClient, event.value, context.myId);
  sync.applyChatEvent(queryClient, event, context, chatSync);
  if (event.case === "call" && event.value.call?.state === chat.CallState.ENDED)
    callEnded(event.value.call.id);
}

/** Takes messages that disappear out of the cache when their time is over; returns what ends it. */
export function watchDisappearing(queryClient: QueryClient): () => void {
  let stop = withDisappeared((disappeared) => {
    stop = disappeared.watchDisappearing(queryClient, chatSync);
  });
  return () => stop();
}

/** After the realtime connection (re)opened: everything that may have been missed is read again. */
export function resynchronize(queryClient: QueryClient): void {
  sync.resynchronize(queryClient, chatSync);
  // Announced to nobody, what a secret talk missed is read by its keys too; none open, none load.
  const open = queryClient.getQueryCache().findAll({ queryKey: chatKeys.timelines });
  const isOpenSecret = ({ queryKey }: { queryKey: readonly unknown[] }) => {
    const conversation = readConversation(queryClient, queryKey[2] as string);
    return conversation !== undefined && sync.isSecret(conversation);
  };
  if (open.some(isOpenSecret)) secretTalk((talk) => talk.secretTalks.resynchronize());
}
