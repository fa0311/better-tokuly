import { useQueryClient } from "@tanstack/react-query";
import type { notes } from "@tokuly/api";
import type { Happening } from "@tokuly/core/happenings";
import { storyKeys } from "@tokuly/core/stories";
import { useOpenPath } from "#/features/engagement";
import { openStoryViewer } from "#/features/stories";
import { useMapUi } from "../ui-store";

/** Opens what a happening is: a story plays over the map, everything else is a page of its own. */
export function useOpenHappening(): (thing: Happening) => void {
  const queryClient = useQueryClient();
  const openPath = useOpenPath();
  return (thing) => {
    const reels = queryClient.getQueryData<notes.StoryReel[]>(storyKeys.tray);
    const reelIndex = reels?.findIndex((reel) => reel.user?.id === thing.user?.id) ?? -1;
    const storyId = thing.subjectId;
    // A story still in the tray, watched or not; the viewer's own has its page.
    if (storyId && reels?.[reelIndex]?.stories.some(({ id }) => id === storyId)) {
      openStoryViewer(
        reels.map(({ user, stories }) => ({ user, stories })),
        { reelIndex, storyId },
      );
    } else if (thing.path) openPath(thing.path);
    // An entry without a page of its own plays in its person's reel.
    else if (thing.user) useMapUi.getState().open({ kind: "story", userId: thing.user.id });
  };
}
