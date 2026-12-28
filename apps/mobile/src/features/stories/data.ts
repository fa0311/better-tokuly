import {
  type QueryClient,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { notes } from "@tokuly/api";
import { yearAndMonth } from "@tokuly/core/format";
import { rereadOnWelcome } from "@tokuly/core/query";
import { applyStoryEvent, storyKeys, storyQueries } from "@tokuly/core/stories";
import { useEffect } from "react";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { notThere } from "#/lib/errors";
import { realtime } from "#/lib/realtime";

/**
 * Stories (記憶) in the query cache. Keys, query options and cache edits are
 * `@tokuly/core/stories`; this file wires them to the phone's API client and
 * the realtime connection.
 */
export const storyClient = () => api().service(notes.StoryService);

/** The tray: the viewer's own reel first, then friends with something unseen, then the rest. */
export function useStoryTray() {
  return useQuery(storyQueries.tray(storyClient));
}

/** The live stories of one person the viewer may see, oldest first. */
export function useUserStories(userId: string, enabled = true) {
  return useQuery({
    ...storyQueries.user(storyClient, userId),
    enabled: enabled && Boolean(userId),
  });
}

/**
 * One story by its ID, asked every time it is opened. A refusal is an answer and is not
 * asked again.
 */
export function useStory(storyId: string) {
  return useQuery({
    ...storyQueries.story(storyClient, storyId),
    enabled: Boolean(storyId),
    refetchOnMount: "always",
    retry: (count, error) => !notThere(error) && count < 2,
  });
}

/** Who watched one of the viewer's stories, most recent first. */
export function useStoryViewers(storyId: string, enabled: boolean) {
  return useInfiniteQuery({ ...storyQueries.viewers(storyClient, storyId), enabled });
}

/** The days of a month on which the viewer left stories. */
export function useStoryCalendar(of: string) {
  const { year, month } = yearAndMonth(of);
  return useQuery(storyQueries.calendar(storyClient, year, month));
}

/** The viewer's own stories, live and archived, newest first; `date` (`YYYY-MM-DD`) narrows to one day. */
export function useArchivedStories(date: string, enabled = true) {
  return useInfiniteQuery({ ...storyQueries.archive(storyClient, date), enabled });
}

/** The highlights on a profile that hold something the viewer may see. */
export function useHighlights(userId: string) {
  return useQuery({ ...storyQueries.highlights(storyClient, userId), enabled: Boolean(userId) });
}

/** One highlight and its stories, in playing order. */
export function useHighlight(highlightId: string | undefined) {
  return useQuery({
    queryKey: storyKeys.highlight(highlightId ?? ""),
    queryFn: () => storyClient().getHighlight({ highlightId: highlightId ?? "" }),
    enabled: Boolean(highlightId),
  });
}

/** Highlights changed: the rows of every profile, each one's stories, and the archive (a story says whether it is in one). */
export function refreshHighlights(queryClient: QueryClient): Promise<unknown> {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ["stories", "highlights"] }),
    queryClient.invalidateQueries({ queryKey: ["stories", "highlight"] }),
    queryClient.invalidateQueries({ queryKey: storyKeys.archives }),
  ]);
}

/**
 * Stories stay current while someone is signed in: a friend posted or
 * deleted one, someone watched or reacted to one of the viewer's own; a new
 * connection reads the tray again.
 */
export function useStoriesSync(): void {
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id ?? "";
  useEffect(() => {
    if (!myId) return;
    const client = realtime();
    // Stories posted before the connection was up, or while it was down, were not announced.
    const offWelcome = rereadOnWelcome(queryClient, client, [storyKeys.tray]);
    const off = client.onFrame((frame) => {
      if (frame.topic) return;
      if (frame.body.case === "notes") applyStoryEvent(queryClient, frame.body.value.event, myId);
    });
    client.start();
    return () => {
      off();
      offWelcome();
    };
  }, [queryClient, myId]);
}
