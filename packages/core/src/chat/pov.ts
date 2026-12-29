import type { QueryClient } from "@tanstack/query-core";
import type { chat } from "@tokuly/api";
import type { ClientSource } from "../query";
import type { LiveActions } from "./live";
import { readTimeline, storeUpdated } from "./message-cache";

/** What happened to a POV request is shown at once, without waiting for the event that follows. */
function storeRequest(queryClient: QueryClient, live: LiveActions, request: chat.PovRequest): void {
  const messages = readTimeline(queryClient, request.conversationId)?.messages ?? [];
  // An answer in a group is a request of its own: only the answer shows it.
  if (!request.parentId) {
    live.setOpenPov(request.conversationId, request);
    const asked = messages.find((message) => message.id === request.requestMessageId);
    if (asked) storeUpdated(queryClient, { ...asked, povRequest: request }, false);
  }
  const answer = messages.find((message) => message.id === request.replyMessageId);
  if (answer?.povReply && request.saved)
    storeUpdated(
      queryClient,
      { ...answer, povReply: { ...answer.povReply, saved: true, expiresAt: undefined } },
      false,
    );
}

export interface PovActionsHost {
  queryClient: QueryClient;
  client: ClientSource<typeof chat.PovService>;
  live: LiveActions;
  /** Does one write and tells what failed; nothing when there is no answer to go by. */
  send<T>(write: () => Promise<T>): Promise<T | undefined>;
}

/**
 * The actions on a POV request: decline (the person asked), cancel or save the answer (the requester).
 * In a group an answer is saved by its own request, `povReply.requestId`.
 */
export function povActions(
  { queryClient, client, live, send }: PovActionsHost,
  requestId: string | undefined,
) {
  const run = async (write: (requestId: string) => Promise<{ request?: chat.PovRequest }>) => {
    if (!requestId) return;
    const answer = await send(() => write(requestId));
    if (answer?.request) storeRequest(queryClient, live, answer.request);
  };
  return {
    decline: () => run((id) => client().declinePov({ requestId: id })),
    cancel: () => run((id) => client().cancelPov({ requestId: id })),
    save: () => run((id) => client().savePov({ requestId: id })),
  };
}
