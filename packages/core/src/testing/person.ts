import { chat, common, create, type MessageInitShape } from "@tokuly/api";
import { accountPerson } from "../chat/person";

/** Somebody with an account in a conversation, named as their ID unless said otherwise. */
export const account = (id: string, displayName = id, more: object = {}): chat.Person =>
  accountPerson(
    create(common.UserSummarySchema, { id, handle: id, displayName, ...more } as MessageInitShape<
      typeof common.UserSummarySchema
    >),
  );

/** How a persona of the conversation looks, at one version. */
export const look = (conversationId: string, id: string, name: string, version = 1): chat.Persona =>
  create(chat.PersonaSchema, { id, conversationId, name, emoji: "🦊", color: 3, version });
