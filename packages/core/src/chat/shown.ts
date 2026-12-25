import type { QueryClient } from "@tanstack/query-core";
import { chat, common, create } from "@tokuly/api";
import { newestIn } from "../identity/held";
import { chatKeys } from "./keys";
import { manages } from "./model";
import { accountPerson, personaPerson, personId, type Shown, type Who, whoIs } from "./person";
import type { Personas } from "./personas";

/**
 * Who somebody is in a conversation: their account, or in an anonymous group their persona there.
 * The server decides it (`backend/crates/chat/src/shown.rs`) and never sends an account from such a
 * group (`./person`), so all a client has to know is that the viewer is a persona there too: "is
 * this mine?" is asked with `viewerIdIn`, not with the ID of the account.
 *
 * How a persona is drawn, and that it has no page, is `../identity`.
 */

/** A group whose members are personas to each other. */
export function isAnonymous(conversation: Pick<chat.Conversation, "kind">): boolean {
  return conversation.kind === chat.ConversationKind.ANONYMOUS_GROUP;
}

/** `whoIs` of what is held now, where nothing is drawn (an event, a list being filtered). */
export const whoIn = (queryClient: QueryClient, conversationId: string): Who =>
  whoIs(
    queryClient.getQueryData<Personas>(chatKeys.personas(conversationId)),
    newestIn(queryClient),
  );

/** The ID the viewer goes by in a conversation; `accountId` where it is not an anonymous group, or not held. */
export function viewerIdIn(conversation: chat.Conversation | undefined, accountId: string): string {
  return conversation?.viewer?.personaId || accountId;
}

/** Who the viewer is to the others in a conversation. */
export function viewerIn(
  conversation: chat.Conversation,
  account: common.UserSummary,
): chat.Person {
  const personaId = conversation.viewer?.personaId;
  return personaId ? personaPerson(personaId) : accountPerson(account);
}

/** The viewer as the others in a conversation see them, to draw. */
export function viewerShown(
  conversation: chat.Conversation,
  account: common.UserSummary,
  who: Who,
): Shown {
  const viewer = viewerIn(conversation, account);
  return who(viewer) ?? create(common.UserSummarySchema, { id: personId(viewer) });
}

/** Somebody of a conversation of whom only the ID is given (who types, who sent a photo). */
export function whoById(conversation: chat.Conversation, id: string, who: Who): Shown | undefined {
  return who(
    isAnonymous(conversation)
      ? personaPerson(id)
      : conversation.members.find((member) => personId(member) === id),
  );
}

/**
 * What is written behind an `@` to mention somebody: the handle, or a persona's name (which has no
 * spaces).
 */
export function mentionNameOf(user: Shown): string {
  return user.persona ? user.displayName : user.handle;
}

/** Whether the viewer sees the members of a group, or only how many they are. */
export function seesMembers(conversation: chat.Conversation): boolean {
  return !conversation.membersHidden || manages(conversation.viewer?.role);
}
