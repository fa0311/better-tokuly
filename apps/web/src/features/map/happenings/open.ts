import { useQueryClient } from "@tanstack/react-query";
import type { notes } from "@tokuly/api";
import type { Happening } from "@tokuly/core/happenings";
import { storyKeys, storyPosts } from "@tokuly/core/stories";
import { useOpenPath } from "#/features/engagement";
import { openStoryViewer } from "#/features/stories";
import { useMe } from "#/stores/session";
import { useFlyTo } from "../camera";
import { markOpened } from "../happenings-store";
import { useMapUi } from "../ui-store";

/**
 * Opens what a happening is, over the map: a friend's story plays, any other post and a plan's or an
 * event's flag have their card, with everything that can be done with it, a trip has its recap. Anything else is a page of its own.
 */
export function useOpenHappening(): (thing: Happening) => void {
  const viewerId = useMe()?.user?.id;
  const queryClient = useQueryClient();
  const openPath = useOpenPath();
  const flyTo = useFlyTo();
  return (thing) => {
    markOpened([thing.id]);
    const { push, open } = useMapUi.getState();
    if (thing.flag) {
      push({ kind: "flag", flag: thing.flag });
      if (thing.at !== "pin") flyTo(thing.at.lng, thing.at.lat);
      return;
    }
    if (thing.drop) {
      push({ kind: "drop", id: thing.drop.id });
      if (thing.at !== "pin") flyTo(thing.at.lng, thing.at.lat);
      return;
    }
    if (thing.way) {
      push({ kind: "recap", thing });
      return;
    }
    const reels = queryClient.getQueryData<notes.StoryReel[]>(storyKeys.tray);
    const reelIndex = reels?.findIndex((reel) => reel.user?.id === thing.user?.id) ?? -1;
    const storyId = thing.subjectId;
    // A story still in the tray, watched or not.
    if (
      thing.user?.id !== viewerId &&
      storyId &&
      reels?.[reelIndex]?.stories.some(({ id }) => id === storyId)
    ) {
      openStoryViewer(
        reels.map(({ user, stories }) => ({ user, posts: storyPosts(stories) })),
        { reelIndex, postId: storyId },
      );
    } else if (thing.post && thing.where)
      push({
        kind: "post",
        thing,
        post: thing.post,
        point: thing.at === "pin" ? undefined : thing.at,
      });
    else if (thing.path) openPath(thing.path);
    // An entry without a page of its own plays in its person's reel.
    else if (thing.user) open({ kind: "story", userId: thing.user.id });
  };
}
