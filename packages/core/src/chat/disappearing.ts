import { chat } from "@tokuly/api";
import { isGroup, isSecret, manages } from "./model";

/**
 * Disappearing messages: the times a conversation may have and who sets
 * them, as the server has it (chat `disappearing.rs`).
 */

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Seconds a message stays; 0 is off. */
const TIMES = [0, DAY, 7 * DAY, 90 * DAY];
/** The same between two people, who also have the short ones. */
const TIMES_OF_TWO = [0, MINUTE, HOUR, DAY, 7 * DAY, 90 * DAY];

export function disappearingTimes(conversation: Pick<chat.Conversation, "kind">): number[] {
  return isGroup(conversation) ? TIMES : TIMES_OF_TWO;
}

/**
 * Whether the viewer may set the time: either of two people who both
 * accepted, a group's managers. The server refuses to turn it on where
 * the setting of somebody in the conversation does (`DISAPPEARING_NOT_ALLOWED`).
 */
export function canSetDisappearing(conversation: chat.Conversation): boolean {
  if (isSecret(conversation) || conversation.readOnly) return false;
  if (conversation.viewer?.requestState !== chat.RequestState.ACCEPTED) return false;
  return !isGroup(conversation) || manages(conversation.viewer.role);
}
