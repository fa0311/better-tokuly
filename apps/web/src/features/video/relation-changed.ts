import { reread } from "@tokuly/core/query";
import { videoKeys } from "@tokuly/core/video";
import type { RelationChanged } from "#/seams/relation-changed";

/** How many videos a playlist has is for the viewer: without those of people in a block with them. */
export default ((queryClient) => {
  void reread(queryClient, [videoKeys.playlists]);
}) satisfies RelationChanged;
