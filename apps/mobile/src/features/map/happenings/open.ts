import { useQueryClient } from "@tanstack/react-query";
import type { notes } from "@tokuly/api";
import type { Happening } from "@tokuly/core/happenings";
import { storyKeys } from "@tokuly/core/stories";
import { router } from "expo-router";
import { hrefOf } from "#/features/navigation/destinations";
import { useMe } from "#/features/session/store";
import { markOpened } from "./store";

/** What a happening opens over the map itself, which holds what is open. */
export interface OpensOnMap {
  /** The card of a post. */
  onPost(thing: Happening): void;
  /** The card of the plan or event a flag stands for. */
  onFlag(thing: Happening): void;
  /** The sheet of a drop. */
  onDrop(thing: Happening): void;
  /** The recap of a trip. */
  onRecap(thing: Happening): void;
  /** Something without a screen of its own plays in this person's reel. */
  onReel(userId: string): void;
}

/**
 * Opens what a happening is, as on the web: a friend's story plays, any other post and a plan's or an
 * event's flag have their card, with everything that can be done with it, a drop has its sheet, a trip its recap. Anything else has a screen of its own.
 */
export function useOpenHappening({
  onPost,
  onFlag,
  onDrop,
  onRecap,
  onReel,
}: OpensOnMap): (thing: Happening) => void {
  const queryClient = useQueryClient();
  const viewerId = useMe()?.user?.id;
  return (thing) => {
    markOpened([thing.id]);
    const { subjectId, user } = thing;
    const reels = queryClient.getQueryData<notes.StoryReel[]>(storyKeys.tray) ?? [];
    // A story still in the tray, watched or not.
    const plays =
      user !== undefined &&
      user.id !== viewerId &&
      reels.some(({ stories }) => stories.some(({ id }) => id === subjectId));
    if (plays) router.push({ pathname: "/stories/of/[userId]", params: { userId: user.id } });
    else if (thing.post && thing.where) onPost(thing);
    else if (thing.flag) onFlag(thing);
    else if (thing.drop) onDrop(thing);
    else if (thing.way) onRecap(thing);
    else if (thing.path) router.push(hrefOf(thing.path) as never);
    else if (user) onReel(user.id);
  };
}
