import type { Happening } from "@tokuly/core/happenings";
import { router } from "expo-router";
import { hrefOf } from "#/features/navigation/destinations";

/**
 * Opens what a happening is: a story in the story viewer, everything else on
 * the screen of its own. What has none (a check-in: its page is this map)
 * plays in its person's reel, over the map.
 */
export function openHappening(thing: Happening, reel: (userId: string) => void): void {
  // The app plays a person's stories; the address names one of them.
  if (thing.path.startsWith("/stories/") && thing.user)
    router.push({ pathname: "/stories/[userId]", params: { userId: thing.user.id } });
  else if (thing.path) router.push(hrefOf(thing.path) as never);
  else if (thing.user) reel(thing.user.id);
}
