import { type chat, type Timestamp, toMillis } from "@tokuly/api";
import { serverNow } from "../server/clock";
import { reachedSeq } from "./model";
import type { Timeline } from "./timeline";

/**
 * Messages that disappeared, taken out of what a query of chat holds. The
 * server never sends one, but what a client read before stays with it, also
 * without a network: each message says when it goes (`expiresAt`), and so
 * does each quote of one. No state and no cache here (`./disappearing` has
 * those), so that a copy on the device is read through it too.
 */

/** Whether something with this time is over. */
export type IsGone = (item: { id?: string; expiresAt?: Timestamp }) => boolean;

/** Gone by the clock, and what the server named as gone (`ids`) whatever the clock says. */
export function goneAt(nowMs: number, ids: ReadonlySet<string> = new Set()): IsGone {
  return ({ id, expiresAt }) =>
    (id !== undefined && ids.has(id)) || (expiresAt !== undefined && toMillis(expiresAt) <= nowMs);
}

/** Whether a message disappeared: one a screen still has in hand (being answered, say). */
export const isGone = (message: Pick<chat.Message, "expiresAt">, nowMs = serverNow()): boolean =>
  goneAt(nowMs)({ expiresAt: message.expiresAt });

/** What a message box answers or edits, as long as it is there: not once it disappeared or was unsent (`read` says). */
export const stillThere = <M extends Pick<chat.Message, "id" | "expiresAt">>(
  message: M | null | undefined,
  read: readonly Pick<chat.Message, "id" | "deleted">[],
): M | undefined =>
  message && !isGone(message) && !read.some(({ id, deleted }) => deleted && id === message.id)
    ? message
    : undefined;

/** The message as it is without what it quotes, when that is gone. */
function unquoted(message: chat.Message, gone: IsGone): chat.Message {
  const quote = message.replyTo;
  if (!quote || quote.unavailable) return message;
  if (!gone({ id: quote.messageId, expiresAt: quote.expiresAt })) return message;
  return {
    ...message,
    replyTo: {
      ...quote,
      sender: undefined,
      text: "",
      thumbnailUrl: "",
      unavailable: true,
      expiresAt: undefined,
    },
  };
}

/** `items` without the ones gone; the same array when nothing changes. */
function left<T>(items: T[], gone: (item: T) => boolean): T[] {
  return items.some(gone) ? items.filter((item) => !gone(item)) : items;
}

function leftMessages(messages: chat.Message[], gone: IsGone): chat.Message[] {
  const staying = left(messages, gone);
  const next = staying.map((message) => unquoted(message, gone));
  return next.some((message, index) => message !== staying[index]) ? next : staying;
}

/** The window without what is gone. It still reaches as far as it did: nothing is missing at its end. */
export function timelineWithout(timeline: Timeline, gone: IsGone): Timeline {
  const messages = leftMessages(timeline.messages, gone);
  return messages === timeline.messages
    ? timeline
    : { ...timeline, messages, reachedSeq: reachedSeq(timeline) };
}

/** A conversation without its preview when that is gone; `newest`: the message that takes its place, if known. */
export function conversationWithout(
  conversation: chat.Conversation,
  gone: IsGone,
  newest?: chat.Message,
): chat.Conversation {
  return conversation.lastMessage && gone(conversation.lastMessage)
    ? { ...conversation, lastMessage: newest }
    : conversation;
}

/** One page of anything of chat's that is paged: conversations, messages, hits, shared media. */
interface Page {
  conversations?: unknown[];
  messages?: chat.Message[];
  items?: chat.SharedMedia[];
}

const isHits = (row: unknown): row is chat.ConversationHits =>
  Array.isArray((row as Partial<chat.ConversationHits>).messages);

function rowWithout(row: unknown, gone: IsGone): unknown {
  if (!isHits(row)) return conversationWithout(row as chat.Conversation, gone);
  const messages = left(row.messages, gone);
  const conversation = row.conversation && conversationWithout(row.conversation, gone);
  if (messages === row.messages && conversation === row.conversation) return row;
  const count = Math.max(row.count - (row.messages.length - messages.length), 0);
  return { ...row, conversation, messages, count };
}

function pageWithout(page: Page, gone: IsGone): Page {
  const next = { ...page };
  if (page.messages) next.messages = leftMessages(page.messages, gone);
  if (page.items)
    next.items = left(page.items, (item) =>
      gone({ id: item.messageId, expiresAt: item.expiresAt }),
    );
  if (page.conversations) {
    const rows = page.conversations.map((row) => rowWithout(row, gone));
    // A conversation found by words that are all gone is not found any more.
    const found = rows.filter((row) => !isHits(row) || row.messages.length > 0);
    if (
      found.length !== page.conversations.length ||
      found.some((row, index) => row !== page.conversations?.[index])
    )
      next.conversations = found;
  }
  const changed = (["messages", "items", "conversations"] as const).some(
    (part) => next[part] !== page[part],
  );
  return changed ? next : page;
}

/** What of chat holds messages: the second part of its key (`chatKeys`). */
const HOLDS_MESSAGES = new Set([
  "list",
  "conversation",
  "timeline",
  "pinned",
  "media",
  "search",
  "searchAll",
]);

export const holdsMessages = (key: readonly unknown[]): boolean =>
  key[0] === "chat" && HOLDS_MESSAGES.has(key[1] as string);

/** What the query under `key` holds, without what is gone; the same object when nothing is. */
export function heldWithout(key: readonly unknown[], data: unknown, gone: IsGone): unknown {
  if (!data || typeof data !== "object" || !holdsMessages(key)) return data;
  if (key[1] === "timeline") return timelineWithout(data as Timeline, gone);
  if (key[1] === "conversation") return conversationWithout(data as chat.Conversation, gone);
  const { pages } = data as { pages?: Page[] };
  if (!Array.isArray(pages)) return data;
  const next = pages.map((page) => pageWithout(page, gone));
  return next.some((page, index) => page !== pages[index]) ? { ...data, pages: next } : data;
}

/** When the first thing in what the query holds goes; `Infinity` when nothing does. */
export function nextGone(key: readonly unknown[], data: unknown): number {
  let next = Number.POSITIVE_INFINITY;
  // Asks about everything that could go, and takes nothing out.
  heldWithout(key, data, ({ expiresAt }) => {
    if (expiresAt) next = Math.min(next, toMillis(expiresAt));
    return false;
  });
  return next;
}
