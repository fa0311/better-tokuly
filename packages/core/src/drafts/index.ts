/**
 * What was typed and not sent, on both clients: a draft of the device, per account and per thing written
 * to or answered. Each client keeps them in one place (`#/lib/drafts` on the web, `#/features/session/drafts`
 * in the app); what a draft is of, and how many there are, is said here.
 */

/** A device keeps this many drafts of an account: the ones typed longest ago go first. */
export const DRAFTS_MAX = 100;

const SECRET = "secret:";
const MESSAGE = "change:message:";

interface Post {
  type: number;
  id: string;
}

/** The key of a draft: what it is written to, or what it answers. */
export const draftKey = {
  /** A talk. A secret one's words are written nowhere (`staysInMemory`). */
  talk: (conversationId: string, secret: boolean) =>
    secret ? `${SECRET}${conversationId}` : conversationId,
  /** A comment on `subject`, or the answer to one of its comments. */
  comment: (subject: Post, answered?: { id: string }) =>
    answered ? `comment:reply:${answered.id}` : `comment:${subject.type}:${subject.id}`,
  /** An answer in a community's thread. */
  thread: (threadId: string) => `thread:${threadId}`,
  /** New words for one's own comment, or for one's own answer in a thread. */
  change: (kind: "comment" | "reply", id: string) => `change:${kind}:${id}`,
  /** New words for one's own message; in a secret talk they are written nowhere either. */
  message: (message: { id: string; conversationId: string }, secret: boolean) =>
    `${secret ? SECRET : ""}${MESSAGE}${message.conversationId}:${message.id}`,
  /** The chat of a broadcast. */
  live: (streamId: string) => `live:${streamId}`,
  /** The chat of a watch party. */
  party: (partyId: string) => `party:${partyId}`,
  /** An answer in words to what passes within a day. */
  passing: (kind: string, id: string) => `${kind}:${id}`,
  /** A question to somebody's box. */
  question: (ownerId: string) => `ask:box:${ownerId}`,
  /** The answer to a question a community asks whoever wants to join. */
  joining: (communityId: string, question: string) => `community:join:${communityId}:${question}`,
  /** Why a stamp pack under review is refused. */
  refusal: (packId: string) => `stamp:refusal:${packId}`,
  /** The answer to a question of one's own box. */
  answer: (questionId: string) => `ask:answer:${questionId}`,
  /** What is said to a friend's prompt. */
  prompt: (promptId: string) => `ask:prompt:${promptId}`,
  /** A note: the new one, one per note answered or quoted, one per topic. */
  note: ({
    replyTo,
    quote,
    channelId,
  }: {
    replyTo?: { id: string };
    quote?: { id: string };
    channelId?: string;
  }) =>
    replyTo
      ? `note:reply:${replyTo.id}`
      : quote
        ? `note:quote:${quote.id}`
        : channelId
          ? `note:channel:${channelId}`
          : "note:new",
  /** "I'm here". */
  here: "note:here",
} as const;

/**
 * Whether a draft is kept while the client runs and never written to the device, where it would lie in the
 * clear next to talks that are encrypted.
 */
export const staysInMemory = (key: string): boolean => key.startsWith(SECRET);

/** Whether a draft is of a talk: what is written to it, or new words for a message in it. */
export function isOfTalk(key: string, conversationId: string): boolean {
  const open = staysInMemory(key) ? key.slice(SECRET.length) : key;
  return open === conversationId || open.startsWith(`${MESSAGE}${conversationId}:`);
}

/** The key an earlier version of the web wrote such a draft under, in the clear. */
export const writtenBefore = (key: string): string => key.slice(SECRET.length);
