import { type chat, common, create, fromDate, toMillis } from "@tokuly/api";
import { manages } from "./model";
import { accountPerson } from "./person";
import { isAnonymous } from "./shown";

/**
 * Who posts in an anonymous group, how often, and as whom, as the server has it (chat
 * `posting.rs`). The managers are held to none of it.
 */

/** Seconds a member may be made to wait between two messages; 0 is off. */
export const SLOW_MODE_TIMES = [0, 10, 30, 60, 300, 900, 3600] as const;

const HOUR = 3_600_000;
/** How long a member may be silenced for; `null` = until it is lifted. */
export const SILENCE_TIMES = [
  { key: "hour", forMs: HOUR },
  { key: "day", forMs: 24 * HOUR },
  { key: "week", forMs: 7 * 24 * HOUR },
  { key: "forever", forMs: null },
] as const;

/** Whether the viewer waits between two messages here. */
export function isSlowed(conversation: chat.Conversation): boolean {
  return conversation.slowModeSeconds > 0 && !manages(conversation.viewer?.role);
}

/** When the viewer may send again under slow mode, in milliseconds; undefined = now. */
export function nextPostAt(
  conversation: chat.Conversation,
  nowMs = Date.now(),
): number | undefined {
  const next = conversation.viewer?.nextPostAt;
  if (!next || !isSlowed(conversation)) return undefined;
  const at = toMillis(next);
  return at > nowMs ? at : undefined;
}

/** The conversation once a message of the viewer's is in it: under slow mode the next one waits. */
export function afterPosting(
  conversation: chat.Conversation,
  posted: chat.Message,
): chat.Conversation {
  if (!conversation.viewer || !isSlowed(conversation)) return conversation;
  const next = toMillis(posted.createdAt) + conversation.slowModeSeconds * 1000;
  const nextPostAt = fromDate(new Date(next));
  return { ...conversation, viewer: { ...conversation.viewer, nextPostAt } };
}

/** Whether the viewer may post as the group itself. */
export function mayPostAsGroup(conversation: chat.Conversation): boolean {
  return isAnonymous(conversation) && manages(conversation.viewer?.role);
}

/** What a group is drawn from where a person would be. */
type Group = Pick<chat.Conversation, "id" | "name" | "icon">;

/** The group as whoever a message is from: its name and icon, and no page. */
export function groupAsSender(group: Group): common.UserSummary {
  return create(common.UserSummarySchema, {
    id: group.id,
    displayName: group.name,
    avatar: group.icon,
  });
}

/** Whom a list of messages names for one: the group for what was posted as it, to its author too. */
export function shownSender(message: chat.Message, group: Group): chat.Person | undefined {
  return message.asGroup ? accountPerson(groupAsSender(group)) : message.sender;
}

function signedOne(message: chat.Message, group: Group): chat.Message {
  const answered = message.replyTo;
  const unsigned = message.asGroup && !message.sender;
  const quoted = answered?.asGroup && !answered.unavailable;
  if (!unsigned && !quoted) return message;
  const sender = accountPerson(groupAsSender(group));
  return {
    ...message,
    sender: unsigned ? sender : message.sender,
    replyTo: answered && quoted ? { ...answered, sender } : answered,
  };
}

/**
 * Messages as they are drawn: what was posted as the group, and an answer to it, is from the group.
 * The viewer's own keep the viewer as sender, so that they stay theirs.
 */
export function signed(messages: chat.Message[], group: Group): chat.Message[] {
  return messages.some((message) => message.asGroup || message.replyTo?.asGroup)
    ? messages.map((message) => signedOne(message, group))
    : messages;
}
