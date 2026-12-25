import { chat } from "@tokuly/api";
import type { ListFilter } from "./keys";

/**
 * What the server calls each list. Apart from the keys, which name no value of the API: what only
 * knows a key (`./personas`, on every page of the web) does not bring the chat services along.
 */
export const LIST_FILTERS: Record<ListFilter, chat.ConversationFilter> = {
  inbox: chat.ConversationFilter.INBOX,
  requests: chat.ConversationFilter.REQUESTS,
  archived: chat.ConversationFilter.ARCHIVED,
};
