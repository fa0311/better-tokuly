import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { loadNow } from "#/lib/load-module";
import { errorMessage } from "../errors";
import { useOpenDirect } from "../open-direct";

/**
 * Starts a voice call with a person in their direct conversation (made when the two never talked).
 * The call opens over the page; a refusal is said in a toast. What a call needs is loaded when
 * somebody calls: the button stands on screens that have nothing else to do with calls.
 */
export function useCallPerson(): (userId: string) => Promise<void> {
  const queryClient = useQueryClient();
  const openDirect = useOpenDirect();
  return async (userId) => {
    const conversation = await openDirect(userId);
    if (!conversation) return;
    try {
      const { startCall } = await loadNow(() => import("./session"));
      await startCall(queryClient, conversation.id, false);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
}
