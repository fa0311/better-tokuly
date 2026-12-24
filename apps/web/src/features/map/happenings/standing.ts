import { useQuery } from "@tanstack/react-query";
import { notes } from "@tokuly/api";
import type { Standing } from "@tokuly/core/happenings";
import { storyQueries } from "@tokuly/core/stories";
import { useFriendStreams } from "#/features/live";
import { api } from "#/lib/api";
import { useMe } from "#/stores/session";

const storyClient = () => api().service(notes.StoryService);

/** How the friends' streams and stories stand right now, which the server's list of happenings does not say. */
export function useStanding(): Standing {
  const viewerId = useMe()?.user?.id ?? "";
  const streams = useFriendStreams();
  const stories = useQuery(storyQueries.tray(storyClient));
  return { viewerId, streams: streams.data ?? [], reels: stories.data ?? [] };
}
