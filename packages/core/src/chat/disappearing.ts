import { chat } from "@tokuly/api";
import { isGroup, isSecret, manages } from "./model";

/**
 * Disappearing messages: the times a conversation may have and who sets
 * them, as the server has it (chat `disappearing.rs`).
 */

const HOUR = 60 * 60;
const DAY = 24 * HOUR;

/** Seconds a message stays; 0 is off. The shortest is for two people only. */
const TIMES = [0, HOUR, DAY, 7 * DAY, 90 * DAY];

export function disappearingTimes(conversation: Pick<chat.Conversation, "kind">): number[] {
  return isGroup(conversation) ? TIMES.filter((seconds) => seconds !== HOUR) : TIMES;
}

/**
 * Whether the viewer may set the time: either of two people who both
 * accepted, a group's managers. The server may still refuse to turn it on,
 * and does not say whom it is about (`DISAPPEARING_NOT_ALLOWED`).
 */
export function canSetDisappearing(conversation: chat.Conversation): boolean {
  if (isSecret(conversation) || conversation.readOnly) return false;
  if (conversation.viewer?.requestState !== chat.RequestState.ACCEPTED) return false;
  return !isGroup(conversation) || manages(conversation.viewer.role);
}
