import { useQueryClient } from "@tanstack/react-query";
import { Bursts, FollowedRooms } from "@tokuly/core/spaces";
import { useEffect } from "react";
import { realtime } from "#/lib/realtime";

const followed = new FollowedRooms(realtime);

/** Follows a room's realtime topic for as long as the calling component is mounted. */
export function useSpaceTopic(spaceId: string | undefined): void {
  const queryClient = useQueryClient();
  useEffect(
    () => (spaceId ? followed.follow(queryClient, spaceId) : undefined),
    [queryClient, spaceId],
  );
}

/** The emoji bursts of rooms, in this browser. */
export const bursts = new Bursts(() => crypto.randomUUID());
