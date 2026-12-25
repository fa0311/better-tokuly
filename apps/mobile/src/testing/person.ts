import { type chat, common, create, type MessageInitShape } from "@tokuly/api";
import { accountPerson } from "@tokuly/core/chat";

/** Somebody with an account, as a conversation names its people. */
export const person = (user: MessageInitShape<typeof common.UserSummarySchema>): chat.Person =>
  accountPerson(create(common.UserSummarySchema, user));
