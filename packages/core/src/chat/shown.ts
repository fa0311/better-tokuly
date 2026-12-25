import { chat, type common } from "@tokuly/api";
import { manages } from "./model";

/**
 * Who somebody is in a conversation: their account, or in an anonymous group their persona there.
 * The server decides it (`backend/crates/chat/src/shown.rs`) and never sends an account from such a
 * group, so all a client has to know is that the viewer is a persona there too: "is this mine?" is
 * asked with `viewerIdIn`, not with the ID of the account.
 *
 * How a persona is drawn, and that it has no page, is `../identity`.
 */

/** A group whose members are personas to each other. */
export function isAnonymous(conversation: Pick<chat.Conversation, "kind">): boolean {
  return conversation.kind === chat.ConversationKind.ANONYMOUS_GROUP;
}

/** The ID the viewer goes by in a conversation; `accountId` where it is not an anonymous group, or not held. */
export function viewerIdIn(conversation: chat.Conversation | undefined, accountId: string): string {
  return conversation?.viewer?.shownAs?.id || accountId;
}

/** Who the viewer is to the others in a conversation. */
export function viewerIn(
  conversation: chat.Conversation,
  account: common.UserSummary,
): common.UserSummary {
  return conversation.viewer?.shownAs ?? account;
}

/**
 * What is written behind an `@` to mention somebody: the handle, or a persona's name (which has no
 * spaces).
 */
export function mentionNameOf(user: common.UserSummary): string {
  return user.persona ? user.displayName : user.handle;
}

/** Whether the viewer sees the members of a group, or only how many they are. */
export function seesMembers(conversation: chat.Conversation): boolean {
  return !conversation.membersHidden || manages(conversation.viewer?.role);
}
