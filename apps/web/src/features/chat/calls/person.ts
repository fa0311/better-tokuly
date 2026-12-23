import { useQueryClient } from "@tanstack/react-query";
import { useOpenDirect } from "../open-direct";
import { startCall } from "./session";

/**
 * Starts a voice call with a person in their direct conversation (made when the two never talked).
 * The call opens over the page; a refusal is said in a toast.
 */
export function useCallPerson(): (userId: string) => Promise<void> {
  const queryClient = useQueryClient();
  const openDirect = useOpenDirect();
  return async (userId) => {
    const conversation = await openDirect(userId);
    if (conversation) await startCall(queryClient, conversation.id, false);
  };
}
