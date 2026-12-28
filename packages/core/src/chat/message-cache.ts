import type { QueryClient } from "@tanstack/query-core";
import type { chat } from "@tokuly/api";
import { type ClientSource, pushAfter, pushTo } from "../query";
import { grown, withLaterAnswer } from "./answer";
import { patchConversation, readConversation } from "./conversation-cache";
import { chatKeys } from "./keys";
import { personId } from "./person";
import { withPoll } from "./poll";
import { viewerIdIn } from "./shown";
import {
  leavesGap,
  type Timeline,
  withCreated,
  withGrown,
  withReaction,
  withUpdated,
} from "./timeline";

/**
 * Messages in the query cache: the window of a conversation's messages
 * (`chatKeys.timeline`), and what a message changes about its conversation
 * (the list preview; what is unread is `./unread`).
 *
 * The window is read through the journal (`docs/domains/realtime.md#client-contract`,
 * rule 2): every change to it is a push (`writeTimeline`), and every page
 * read other than the first, and every answer that carries a message, goes
 * through `pushAfter` (`MessagePager`, `storeAnswer`, `toggleReaction`). A
 * page read before a message was edited or unsent cannot bring its old copy
 * back: the change is applied again after it.
 */

export function readTimeline(
  queryClient: QueryClient,
  conversationId: string,
): Timeline | undefined {
  return queryClient.getQueryData<Timeline>(chatKeys.timeline(conversationId));
}

/**
 * Pushes a change to a held timeline, and to every read of it in flight;
 * nothing happens to one that is not held. Changes must be safe to apply
 * again (by ID).
 */
export function writeTimeline(
  queryClient: QueryClient,
  conversationId: string,
  change: (timeline: Timeline) => Timeline,
): void {
  pushTo<Timeline>(queryClient, chatKeys.timeline(conversationId), change);
}

/** The conversation whose newest message has a new version; another message changes nothing. */
function withPreview(conversation: chat.Conversation, message: chat.Message): chat.Conversation {
  const last = conversation.lastMessage;
  return last?.id === message.id
    ? { ...conversation, lastMessage: withLaterAnswer(last, message) }
    : conversation;
}

/**
 * The conversation after a message was added: its list preview. A copy that
 * already has the message (`lastSeq`) only takes its newer version.
 */
function conversationWith(
  conversation: chat.Conversation,
  message: chat.Message,
): chat.Conversation {
  if (message.seq <= conversation.lastSeq) return withPreview(conversation, message);
  return {
    ...conversation,
    lastMessage: message,
    lastSeq: message.seq,
    lastActivityAt: message.createdAt ?? conversation.lastActivityAt,
  };
}

/** What storing a new message found out. */
export interface Stored {
  /** The client holds the conversation (false: it is new to this client). */
  known: boolean;
  /**
   * Messages between the held window and this one were missed: the window
   * was left as it is, and the caller fetches what is missing.
   */
  missed: boolean;
}

/**
 * Stores a message that was just created — one this client sent (from the
 * response) or one announced by an event.
 */
export function storeCreated(queryClient: QueryClient, message: chat.Message): Stored {
  const timeline = readTimeline(queryClient, message.conversationId);
  const missed = Boolean(timeline && !timeline.hasNewer && leavesGap(timeline, message));
  writeTimeline(queryClient, message.conversationId, (current) => withCreated(current, message));
  const known = patchConversation(queryClient, message.conversationId, (conversation) =>
    conversationWith(conversation, message),
  );
  return { known, missed };
}

/** The conversation's list preview after its newest message changed. */
function storePreview(queryClient: QueryClient, message: chat.Message): void {
  patchConversation(queryClient, message.conversationId, (conversation) =>
    withPreview(conversation, message),
  );
}

/** Stores the words an answer of Tokuly Bot has now, in the window and in the list preview. */
export function storeGrown(queryClient: QueryClient, answer: chat.AnswerGrew): void {
  writeTimeline(queryClient, answer.conversationId, (current) => withGrown(current, answer));
  patchConversation(queryClient, answer.conversationId, (conversation) =>
    conversation.lastMessage?.id === answer.messageId
      ? { ...conversation, lastMessage: grown(conversation.lastMessage, answer) }
      : conversation,
  );
}

/** Stores a changed message (edited, deleted, pinned, preview arrived…). */
export function storeUpdated(
  queryClient: QueryClient,
  message: chat.Message,
  fromEvent: boolean,
): void {
  writeTimeline(queryClient, message.conversationId, (current) =>
    withUpdated(current, message, fromEvent),
  );
  storePreview(queryClient, message);
}

/**
 * Stores the message a mutation answered with (edited, unsent, pinned): the
 * answer, then what was pushed while it was on its way (`pushAfter`), so a
 * newer edit or reaction stays — in the list preview too, which takes the
 * timeline's copy. Returns the answer.
 */
export async function storeAnswer<Answer extends { message?: chat.Message }>(
  queryClient: QueryClient,
  conversationId: string,
  read: () => Promise<Answer>,
): Promise<Answer> {
  let answer: Answer | undefined;
  await pushAfter<Timeline>(queryClient, chatKeys.timeline(conversationId), async () => {
    answer = await read();
    const message = answer.message;
    return message && ((timeline) => withUpdated(timeline, message, false));
  });
  const message = answer?.message;
  if (message)
    storePreview(
      queryClient,
      readTimeline(queryClient, conversationId)?.messages.find((held) => held.id === message.id) ??
        message,
    );
  return answer as Answer;
}

/** Stores what became of a message's poll: voted in, or ended. */
export function storePoll(
  queryClient: QueryClient,
  conversationId: string,
  change: Parameters<typeof withPoll>[1],
): void {
  writeTimeline(queryClient, conversationId, (current) => withPoll(current, change));
}

/** Applies one person's reaction change to the stored message. */
export function storeReaction(
  queryClient: QueryClient,
  conversationId: string,
  messageId: string,
  change: { emoji: string; added: boolean; count: number; byMe: boolean },
): void {
  writeTimeline(queryClient, conversationId, (current) => withReaction(current, messageId, change));
}

/**
 * One member more has read the viewer's messages after `fromSeq` up to `readSeq`: counted on them,
 * never past everybody else in the group. A count cannot be pushed to a read in flight as other
 * changes are (`writeTimeline`): its answer may have this reader in it already.
 */
export function storeRead(
  queryClient: QueryClient,
  read: Pick<chat.ReadReceiptChanged, "conversationId" | "fromSeq" | "readSeq">,
  accountId: string,
): void {
  const conversation = readConversation(queryClient, read.conversationId);
  if (!conversation) return;
  const myId = viewerIdIn(conversation, accountId);
  const others = conversation.memberCount - 1;
  queryClient.setQueryData<Timeline>(
    chatKeys.timeline(read.conversationId),
    (timeline) =>
      timeline && {
        ...timeline,
        messages: timeline.messages.map((held) =>
          personId(held.sender) === myId &&
          held.seq > read.fromSeq &&
          held.seq <= read.readSeq &&
          held.readCount < others
            ? { ...held, readCount: held.readCount + 1 }
            : held,
        ),
      },
  );
}

/** Adds or removes the viewer's reaction, showing it at once and settling on the server's answer. */
export async function toggleReaction(
  queryClient: QueryClient,
  client: ClientSource<typeof chat.MessageService>,
  message: chat.Message,
  emoji: string,
): Promise<void> {
  const held = message.reactions.find((reaction) => reaction.emoji === emoji);
  const adding = !held?.reactedByMe;
  // The viewer's own reaction as it will be, and as it was: absolute, so safe to apply again.
  const count = held?.count ?? 0;
  const after = { emoji, added: adding, count: count + (adding ? 1 : -1), byMe: true };
  const before = { emoji, added: !adding, count, byMe: true };
  storeReaction(queryClient, message.conversationId, message.id, after);
  try {
    await pushAfter<Timeline>(queryClient, chatKeys.timeline(message.conversationId), async () => {
      const { reactions } = adding
        ? await client().addReaction({ messageId: message.id, emoji })
        : await client().removeReaction({ messageId: message.id, emoji });
      return (timeline) => ({
        ...timeline,
        messages: timeline.messages.map((candidate) =>
          candidate.id === message.id ? { ...candidate, reactions } : candidate,
        ),
      });
    });
  } catch (error) {
    storeReaction(queryClient, message.conversationId, message.id, before);
    throw error;
  }
}
