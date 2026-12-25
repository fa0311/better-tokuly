import { useQuery } from "@tanstack/react-query";
import { chat } from "@tokuly/api";
import type { Told } from "@tokuly/core/actions";
import { type Capabilities, callsOf, capabilitiesOf, capabilitiesQuery } from "@tokuly/core/chat";
import { api } from "#/lib/api";

// The chat area's keys live in `@tokuly/core/chat`; most of the folder reads them from here.
export { type Capabilities, chatKeys, LIST_FILTERS, type ListFilter } from "@tokuly/core/chat";

export const conversationClient = () => api().service(chat.ConversationService);
export const messageClient = () => api().service(chat.MessageService);
export const povClient = () => api().service(chat.PovService);
export const callClient = () => api().service(chat.CallService);
export const assistClient = () => api().service(chat.AssistService);

/**
 * Limits and optional features of this server. Until the answer is in, the
 * optional features (calls, AI) count as off, so their controls never flash.
 */
export function useCapabilities(): Capabilities {
  return capabilitiesOf(useCapabilitiesRead().data);
}

/** The read itself: what keeps the room of a control until it is known asks it. */
export function useCapabilitiesRead() {
  return useQuery(capabilitiesQuery(conversationClient));
}

/**
 * What a call button goes by. `reading`: the server is being asked for the first time, and the
 * button's room is kept, unseen; once a try has failed it is `unknown`, and the button says so.
 */
export function useCalls(): { calls: Told; reading: boolean } {
  const read = useCapabilitiesRead();
  return { calls: callsOf(read.data), reading: read.isLoading && read.failureCount === 0 };
}
