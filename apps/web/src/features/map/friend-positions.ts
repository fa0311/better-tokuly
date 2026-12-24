import { useQueryClient } from "@tanstack/react-query";
import { friendsTold, mapKeys } from "@tokuly/core/map";
import { rereadOnWelcome } from "@tokuly/core/query";
import { useEffect } from "react";
import { realtime } from "#/lib/realtime";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";

/**
 * Runs on every page while someone is signed in, so that a position never
 * stays in memory longer than its reason for being there:
 * - someone who stops being visible to me (unfriended, blocked, banned)
 *   leaves the store at once, whatever page is open (an ended friendship:
 *   `./forget-user.ts`);
 * - the store is emptied when the account signs out or another one signs in,
 *   so the next account never sees the previous one's friends.
 * It also takes the pushes of where friends are and who is online (`friendsTold`, as the phone does).
 */
export function useFriendPositionsHousekeeping(): void {
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  useEffect(() => {
    const client = realtime();
    const offFrame = client.onFrame((frame) =>
      friendsTold(queryClient, useLocations.getState(), frame),
    );
    const offWelcome = rereadOnWelcome(queryClient, client, [mapKeys.positions]);
    client.start();
    return () => {
      offFrame();
      offWelcome();
      useLocations.getState().clear();
    };
  }, [queryClient, myId]);
}
