import type { QueryClient } from "@tanstack/query-core";
import type { chat } from "@tokuly/api";
import { type ClientSource, type HeldOnce, heldOnceQuery, holdNewest } from "../query";
import { chatKeys } from "./keys";

/**
 * How the personas of an anonymous group look: held once per conversation, by ID
 * (`../query/held-once`). Messages, reactions, members and all else that names one have its ID;
 * who that is, a screen asks `whoIs` (`./person`) with what is held here.
 *
 * Every answer of the chat services and every chat event brings the looks of whom it names. Answers
 * enter where they arrive (`keepAnswered`, given to `Api.onAnswer` by each app), events in
 * `applyChatEvent`: no caller has to remember it. After a reconnect the store asks again for those
 * it holds (`resynchronize`).
 */

export type Personas = HeldOnce<chat.Persona>;

/** The most `GetPersonas` takes at once. */
const AT_ONCE = 200;

/** The looks of a conversation's personas; empty for one that is not an anonymous group. */
export const personasQuery = (
  client: ClientSource<typeof chat.ConversationService>,
  conversationId: string,
) =>
  heldOnceQuery<chat.Persona>(
    chatKeys.personas(conversationId),
    async (personaIds, signal) =>
      (await client().getPersonas({ conversationId, personaIds }, { signal })).personas,
    AT_ONCE,
  );

/** Puts looks into the stores of the conversations they are of; an older one changes nothing. */
export function keepPersonas(queryClient: QueryClient, personas: readonly chat.Persona[]): void {
  const byConversation = new Map<string, chat.Persona[]>();
  for (const persona of personas) {
    const of = byConversation.get(persona.conversationId);
    if (of) of.push(persona);
    else byConversation.set(persona.conversationId, [persona]);
  }
  for (const [conversationId, of] of byConversation)
    holdNewest(queryClient, chatKeys.personas(conversationId), of);
}

/** Keeps the looks an answer of the API brings beside its rows, if it is one that does. */
export function keepAnswered(queryClient: QueryClient, answer: { $typeName: string }): void {
  if (!answer.$typeName.startsWith("tokuly.chat.v1.") || !("personas" in answer)) return;
  keepPersonas(queryClient, answer.personas as chat.Persona[]);
}

/** The looks a chat event brings. */
export function personasOf(event: chat.ChatEvent["event"]): readonly chat.Persona[] {
  switch (event.case) {
    case "personaChanged":
      return event.value.persona ? [event.value.persona] : [];
    case "messageCreated":
    case "messageUpdated":
    case "reactionChanged":
    case "conversationUpdated":
    case "typing":
      return event.value.personas;
    default:
      return [];
  }
}
