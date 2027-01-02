import type { moments } from "@tokuly/api";
import { vlogReels } from "@tokuly/core/moments";
import { openStoryViewer } from "#/features/stories/viewer-store";

/**
 * Plays a list of vlogs as it is now: a person's in the order of their times, then the next person's. From `vlog` on,
 * or from the first of the list's first person.
 */
export function playVlogs(vlogs: readonly moments.Vlog[], vlog?: moments.Vlog): void {
  const { reels, start, from } = vlogReels(vlogs, vlog?.id);
  openStoryViewer(reels, { reelIndex: start, postId: from });
}
