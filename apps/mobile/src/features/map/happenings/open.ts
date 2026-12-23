import type { Happening } from "@tokuly/core/happenings";
import { router } from "expo-router";
import { hrefOf } from "#/features/navigation/destinations";

/** Opens what a happening is: a story in the story viewer, everything else on the screen of its own. */
export function openHappening(thing: Happening): void {
  if (thing.kind === "story" && thing.user)
    router.push({ pathname: "/stories/[userId]", params: { userId: thing.user.id } });
  else if (thing.path) router.push(hrefOf(thing.path) as never);
  else if (thing.user)
    router.push({ pathname: "/u/[handle]", params: { handle: thing.user.handle } });
}
