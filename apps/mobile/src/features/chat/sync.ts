import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { chat, common } from "@tokuly/api";
import {
  applyChatEvent,
  hasLeft,
  isOver,
  isSecret,
  noteLive,
  participantState,
  personId,
  readConversation,
  resynchronize,
  viewerIdIn,
} from "@tokuly/core/chat";
import { watchDisappearing } from "@tokuly/core/chat/disappeared";
import { dropEndedTalks } from "@tokuly/core/chat/ended";
import { peopleOf } from "@tokuly/secret-talk/client";
import { useEffect } from "react";
import { currentAccount, isActive } from "#/features/session/account";
import { draftsReady, dropDraftsOf, useDrafts } from "#/features/session/drafts";
import { useMe } from "#/features/session/store";
import { realtime } from "#/lib/realtime";
import { endIncomingCall } from "#/platform/call-screen";
import { platform } from "#/platform/device";
import { useAfterFirstScreen } from "#/seams/background";
import { callEnded } from "./calls/session";
import { callClient, chatSync, conversationClient, useConversationList } from "./data";
import { useLive } from "./live";
import { clearOutbox, settle } from "./outbox";
import { secretTalks } from "./secret/talk";

/**
 * What an event says of a secret talk: a message to read, one that was unsent (what it said leaves
 * the phone, the talk opened or not), and a group that changed (a device came or went, it was
 * accepted), which the account's devices bring their keys up to; and that the person is in it no
 * more, whose keys leave the phone. Only talks this phone knows; the
 * cryptography loads for them.
 */
function noteSecret(queryClient: QueryClient, event: chat.ChatEvent["event"], myId: string): void {
  if (event.case === "messageCreated" || event.case === "messageUpdated") {
    const message = event.value.message;
    // An unsent one comes back as a tombstone, without its ciphertext.
    if (message && (message.encrypted || message.kind === chat.MessageKind.ENCRYPTED))
      secretTalks.messageChanged(message, myId);
  } else if (event.case === "secretTalk") {
    const conversation = readConversation(queryClient, event.value.conversationId);
    if (conversation?.viewer?.requestState === chat.RequestState.ACCEPTED)
      secretTalks.sync(conversation.id, peopleOf(conversation), myId, "inTurn");
  } else if (event.case === "conversationRemoved") {
    const conversation = readConversation(queryClient, event.value.conversationId);
    if (conversation && isSecret(conversation) && hasLeft(event.value))
      secretTalks.left(conversation.id, myId);
  }
}

/** The message this phone was sending, once the server has it. */
function noteSent(
  queryClient: QueryClient,
  event: chat.ChatEvent["event"],
  accountId: string,
): void {
  const message = event.case === "messageCreated" ? event.value.message : undefined;
  // One of a secret talk goes when it was read here, right after: its bubble stays meanwhile.
  if (!message?.clientId || message.encrypted) return;
  const conversation = readConversation(queryClient, message.conversationId);
  if (personId(message.sender) === viewerIdIn(conversation, accountId))
    settle(message.conversationId, message.clientId);
}

/** A call that is over, or that this phone need not ring for, ends here too. */
function noteCall(event: chat.ChatEvent["event"], accountId: string): void {
  const call = event.case === "call" ? event.value.call : undefined;
  if (!call) return;
  const ended = call.state === chat.CallState.ENDED;
  if (ended) callEnded(call.id);
  if (
    platform === common.Platform.IOS &&
    (ended || participantState(call, accountId) !== chat.CallParticipantState.RINGING)
  )
    endIncomingCall(call.id);
}

/** The drafts of talks that ended while the app was away go, once what the phone kept of them was read. */
async function forgetEnded(queryClient: QueryClient): Promise<void> {
  const account = currentAccount();
  if (!account) return;
  await draftsReady();
  if (!isActive(account)) return;
  await dropEndedTalks(queryClient, conversationClient, {
    keys: Object.keys(useDrafts.getState().texts),
    current: () => isActive(account),
    drop: (conversationId) => dropDraftsOf("talk", conversationId),
  });
}

/**
 * Chat, for as long as an account is signed in, whatever screen is open:
 * every realtime chat event goes into the cache (lists, open conversations,
 * the unread badge), and a new connection catches up on what it missed.
 * The account leaving takes its outbox and live state with it.
 */
export function useChatSync(): void {
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id ?? "";
  // Loaded ahead of the chat tab (it opens without a spinner), once the first screen is up.
  const inbox = useConversationList("inbox", { enabled: useAfterFirstScreen() });
  useEffect(() => {
    if (!myId) return;
    const client = realtime();
    const off = client.onFrame((frame) => {
      if (frame.topic) return;
      if (frame.body.case === "welcome") {
        void resynchronize(queryClient, chatSync).then(() => forgetEnded(queryClient));
        secretTalks.resynchronize();
      } else if (frame.body.case === "presence")
        useLive.getState().setOnline(frame.body.value.userId, frame.body.value.online);
      else if (frame.body.case === "chat") {
        const event = frame.body.value.event;
        noteLive(useLive.getState(), event);
        noteSent(queryClient, event, myId);
        noteCall(event, myId);
        noteSecret(queryClient, event, myId);
        if (event.case === "conversationRemoved" && isOver(event.value))
          dropDraftsOf("talk", event.value.conversationId);
        if (event.case === "messageUpdated" && event.value.message?.deleted)
          dropDraftsOf("message", event.value.message.id);
        applyChatEvent(queryClient, event, { myId }, chatSync);
      }
    });
    client.start();
    const unwatch = watchDisappearing(queryClient, chatSync);
    return () => {
      off();
      unwatch();
      clearOutbox();
      useLive.getState().reset();
    };
  }, [queryClient, myId]);

  // A call that was already ringing or running when the app connected was announced before it
  // listened: ask for it.
  const withCall = (inbox.data?.pages ?? [])
    .flatMap((page) => page.conversations)
    .map((conversation) => conversation.activeCallId)
    .filter(Boolean)
    .join(",");
  useEffect(() => {
    for (const callId of withCall ? withCall.split(",") : []) {
      if (useLive.getState().calls[callId]) continue;
      void callClient()
        .getCall({ callId })
        .then((response) => response.call && useLive.getState().setCall(response.call))
        .catch(() => {});
    }
  }, [withCall]);
}
