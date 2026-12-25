import { chat } from "@tokuly/api";
import { accountOf } from "./person";

/**
 * An answer of Tokuly Bot is one message that grows while the AI service writes it
 * (`Message.answerState`). Its text has several writers whose pushes may overtake each other (the
 * worker that writes, whoever stops it, an edit of its pins), so its copies are compared
 * (`docs/domains/realtime.md#client-contract`, rule 4): between two that are being written the
 * higher revision wins, and one that ended never goes back to being written.
 */

export const isBeingWritten = (message: Pick<chat.Message, "answerState">): boolean =>
  message.answerState === chat.AnswerState.WRITING;

/** An answer of a bot: it says its time, or how it stands, whatever comes after it, so that its bubble keeps its width. */
export const isAnswer = (message: chat.Message): boolean =>
  Boolean(accountOf(message.sender)?.bot && message.replyTo) && !message.deleted;

/**
 * `incoming`, with the words of `held` where those are later. Every way a message gets into the
 * cache goes through here.
 */
export function withLaterAnswer(held: chat.Message, incoming: chat.Message): chat.Message {
  if (!isBeingWritten(incoming) || incoming.id !== held.id) return incoming;
  if (isBeingWritten(held) && held.answerRevision <= incoming.answerRevision) return incoming;
  // Unsent since: nothing of an older copy comes back.
  if (held.deleted) return held;
  return {
    ...incoming,
    text: held.text,
    answerState: held.answerState,
    answerRevision: held.answerRevision,
  };
}

/** The message with the words it has now; one that ended, or is further already, stays as it is. */
export function grown(
  message: chat.Message,
  { messageId, text, revision }: Pick<chat.AnswerGrew, "messageId" | "text" | "revision">,
): chat.Message {
  return message.id === messageId && isBeingWritten(message) && message.answerRevision < revision
    ? { ...message, text, answerRevision: revision }
    : message;
}
