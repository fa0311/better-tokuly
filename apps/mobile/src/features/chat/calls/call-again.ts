import { useQueryClient } from "@tanstack/react-query";
import { callAgain, type Told } from "@tokuly/core/actions";
import { useReason } from "#/features/engagement/action-tiles";
import { explain } from "#/lib/say";
import { startCall, useCallSession } from "./session";

/**
 * Calling again where a call is over (`callAgain` of `@tokuly/core/actions`): nothing where the
 * viewer may start none; `refused` while they are in another or the server has not said whether it
 * has calls, which `start` then says.
 */
export function useCallAgain(
  conversationId: string,
  { calls, video }: { calls: Told; video: boolean },
): { refused: string | undefined; start(): void } | undefined {
  const queryClient = useQueryClient();
  const reasonOf = useReason();
  const inCall = useCallSession((state) => state.active !== null);
  const slot = callAgain(conversationId, { calls, inCall }, "app");
  if (!slot) return undefined;
  const refused = reasonOf(slot);
  return {
    refused,
    start: () => (refused ? explain(refused) : void startCall(queryClient, conversationId, video)),
  };
}
