import { useQuery } from "@tanstack/react-query";
import { chat } from "@tokuly/api";
import type { Told } from "@tokuly/core/actions";
import {
  type Capabilities,
  capabilitiesOf,
  capabilitiesQuery,
  featureOf,
  type OptionalFeature,
} from "@tokuly/core/chat";
import { api } from "#/lib/api";

// The chat area's keys live in `@tokuly/core/chat`; most of the folder reads them from here.
export { type Capabilities, chatKeys, LIST_FILTERS, type ListFilter } from "@tokuly/core/chat";

export const conversationClient = () => api().service(chat.ConversationService);
export const messageClient = () => api().service(chat.MessageService);
export const povClient = () => api().service(chat.PovService);
export const callClient = () => api().service(chat.CallService);
export const assistClient = () => api().service(chat.AssistService);

/**
 * The limits of this server, its defaults until the answer is in; `useFeature` answers what it has.
 */
export function useCapabilities(): Capabilities {
  return capabilitiesOf(useCapabilitiesRead().data);
}

/** The read itself: what keeps the room of a control until it is known asks it. */
export function useCapabilitiesRead() {
  return useQuery(capabilitiesQuery(conversationClient));
}

/**
 * What the control of an optional feature goes by. `reading`: the server is being asked for the
 * first time, and the control's room is kept, unseen; once a try has failed the feature is
 * `unknown`, and the control says so.
 */
export function useFeature(feature: OptionalFeature): { has: Told; reading: boolean } {
  const read = useCapabilitiesRead();
  return { has: featureOf(read.data, feature), reading: read.isLoading && read.failureCount === 0 };
}
