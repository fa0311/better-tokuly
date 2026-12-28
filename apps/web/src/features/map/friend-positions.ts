import { useQueryClient } from "@tanstack/react-query";
import type { geo } from "@tokuly/api";
import { friendsTold, keepPositions, mapKeys, tripPushed } from "@tokuly/core/map";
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
 * It also takes the pushes of where friends are and who is online (`friendsTold`, as the phone does),
 * and those of their trips: a plan's page says who is on their way, and one that is not mine to see any
 * more goes from there as from the map.
 */
export function useFriendPositionsHousekeeping(): void {
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  useEffect(() => {
    const client = realtime();
    // Where friends were last seen is kept with the account's lists (`mapKeys.lastPins`): shown
    // until the first snapshot answers, and at all without a connection. What the map holds is
    // written back as it changes, so someone who left it is out of the next copy.
    const kept = queryClient.getQueryData<geo.FriendLocation[]>(mapKeys.lastPins);
    if (kept?.length) useLocations.getState().showKept(kept);
    const offPins = useLocations.subscribe((state, before) => {
      if (state.friends !== before.friends)
        queryClient.setQueryData(mapKeys.lastPins, Object.values(state.friends));
    });
    const offFrame = client.onFrame((frame) => {
      friendsTold(queryClient, useLocations.getState(), frame);
      if (!frame.topic && frame.body.case === "geo") tripPushed(queryClient, frame.body.value);
    });
    const offWelcome = rereadOnWelcome(queryClient, client, [
      mapKeys.positions,
      mapKeys.trips,
      mapKeys.plansTrips,
    ]);
    const offPositions = keepPositions(queryClient, client);
    client.start();
    return () => {
      // Before the store is emptied: an empty map is not what was last seen.
      offPins();
      offFrame();
      offWelcome();
      useLocations.getState().clear();
      offPositions();
    };
  }, [queryClient, myId]);
}
