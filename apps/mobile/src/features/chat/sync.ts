import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { chat, common } from "@tokuly/api";
import {
  applyChatEvent,
  hasLeft,
  isSecret,
  participantState,
  personId,
  readConversation,
  resynchronize,
  viewerIdIn,
} from "@tokuly/core/chat";
import { watchDisappearing } from "@tokuly/core/chat/disappeared";
import { peopleOf } from "@tokuly/secret-talk/client";
import { useEffect } from "react";
import { useMe } from "#/features/session/store";
import { realtime } from "#/lib/realtime";
import { endIncomingCall } from "#/platform/call-screen";
import { platform } from "#/platform/device";
import { useAfterFirstScreen } from "#/seams/background";
import { callEnded } from "./calls/session";
import { callClient, chatSync, useConversationList } from "./data";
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

/** What an event says that no query holds: typing, who is there, read cursors, calls, a POV request, the message this phone was sending. */
function noteLive(
  queryClient: QueryClient,
  event: chat.ChatEvent["event"],
  accountId: string,
): void {
  const live = useLive.getState();
  switch (event.case) {
    case "messageCreated": {
      const message = event.value.message;
      const conversation = message && readConversation(queryClient, message.conversationId);
      const mine = personId(message?.sender) === viewerIdIn(conversation, accountId);
      // One of a secret talk goes when it was read here, right after: its bubble stays meanwhile.
      if (message?.clientId && mine && !message.encrypted)
        settle(message.conversationId, message.clientId);
      if (message?.kind === chat.MessageKind.POV_REQUEST)
        live.setOpenPov(message.conversationId, message.povRequest);
      break;
    }
    case "messageUpdated": {
      const message = event.value.message;
      if (event.value.reason === chat.MessageUpdateReason.POV && message?.povRequest)
        live.setOpenPov(message.conversationId, message.povRequest);
      break;
    }
    case "readReceipt":
      // Without a reader it is a count (an anonymous group), which the messages hold.
      if (event.value.userId)
        live.moveCursor(event.value.conversationId, event.value.userId, event.value.readSeq);
      break;
    case "typing":
      live.setTyping(event.value.conversationId, event.value.userId, event.value.typing);
      break;
    case "presence":
      live.setPresent(event.value.conversationId, event.value.presentUserIds);
      break;
    case "call": {
      const call = event.value.call;
      if (!call) break;
      live.setCall(call);
      if (call.state === chat.CallState.ENDED) {
        callEnded(call.id);
      }
      if (
        platform === common.Platform.IOS &&
        (call.state === chat.CallState.ENDED ||
          participantState(call, accountId) !== chat.CallParticipantState.RINGING)
      )
        endIncomingCall(call.id);
      break;
    }
    default:
      break;
  }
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
        resynchronize(queryClient, chatSync);
        secretTalks.resynchronize();
      } else if (frame.body.case === "presence")
        useLive.getState().setOnline(frame.body.value.userId, frame.body.value.online);
      else if (frame.body.case === "chat") {
        const event = frame.body.value.event;
        noteLive(queryClient, event, myId);
        noteSecret(queryClient, event, myId);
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
