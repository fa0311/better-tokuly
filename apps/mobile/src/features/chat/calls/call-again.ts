import { useQueryClient } from "@tanstack/react-query";
import { callAgain } from "@tokuly/core/actions";
import { startCall, useCallSession } from "./session";

/**
 * Calling again where a call is over (`callAgain` of `@tokuly/core/actions`): nothing where the
 * viewer may start none; `dimmed` while they are in another, which `start` then says.
 */
export function useCallAgain(
  conversationId: string,
  { may, video }: { may: boolean; video: boolean },
): { dimmed: boolean; start(): void } | undefined {
  const queryClient = useQueryClient();
  const inCall = useCallSession((state) => state.active !== null);
  const slot = callAgain(conversationId, { may, inCall }, "app");
  return (
    slot && {
      dimmed: slot.dimmed !== undefined,
      start: () => void startCall(queryClient, conversationId, video),
    }
  );
}
