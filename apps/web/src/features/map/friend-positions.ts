import { useQueryClient } from "@tanstack/react-query";
import { friendPinTold, mapKeys } from "@tokuly/core/map";
import { reread, rereadOnWelcome } from "@tokuly/core/query";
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
 * It also takes the pushes of where friends are, and keeps the server clock in step from the connection's welcome frame.
 */
export function useFriendPositionsHousekeeping(): void {
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  useEffect(() => {
    const client = realtime();
    const forget = (userId: string, removalSequence: bigint) => {
      useLocations.getState().remove(userId, removalSequence);
      void reread(queryClient, [mapKeys.friends]);
    };
    const offFrame = client.onFrame((frame) => {
      if (frame.topic) return;
      if (frame.body.case === "geo") {
        const { event, removalSequence } = frame.body.value;
        if (event.case === "location") {
          useLocations.getState().upsert(event.value, removalSequence);
          friendPinTold(queryClient, event.value.userId, removalSequence);
        } else if (event.case === "locationRemovedUserId") forget(event.value, removalSequence);
      }
    });
    const offWelcome = rereadOnWelcome(queryClient, client, [mapKeys.positions]);
    client.start();
    return () => {
      offFrame();
      offWelcome();
      useLocations.getState().clear();
    };
  }, [queryClient, myId]);
}
