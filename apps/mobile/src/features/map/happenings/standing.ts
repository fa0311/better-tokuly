import type { Standing } from "@tokuly/core/happenings";
import { useFriendStreams } from "#/features/live/data";
import { useMe } from "#/features/session/store";
import { useStoryTray } from "#/features/stories/data";

/** How the friends' streams and stories stand right now, which the server's list of happenings does not say. */
export function useStanding(): Standing {
  const viewerId = useMe()?.user?.id ?? "";
  const streams = useFriendStreams();
  const stories = useStoryTray();
  return { viewerId, streams: streams.data ?? [], reels: stories.data ?? [] };
}
