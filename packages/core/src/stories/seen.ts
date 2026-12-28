import type { QueryClient } from "@tanstack/query-core";
import type { moments, notes } from "@tokuly/api";
import { patchMoment, vlogViewed } from "../moments";
import type { ClientSource } from "../query";
import { patchStory } from "./cache";
import { type DaySegment, isUnseen, postOf } from "./segments";

/** Who is told that a post was watched: the domain it is of. */
export interface DayClients {
  stories: ClientSource<typeof notes.StoryService>;
  moments: ClientSource<typeof moments.MomentService>;
  vlogs: ClientSource<typeof moments.VlogService>;
}

/**
 * Watching a friend's post counts once, when it is really shown (its picture is up, the page or
 * the app in front). The viewer's own never count, nor one already watched, nor a moment that is
 * still locked. Every cached copy shows it watched once the server has it; a failed mark is tried
 * again the next time it is shown.
 */
export function seenMarker(
  queryClient: QueryClient,
  clients: DayClients,
): (segment: DaySegment, mine: boolean) => void {
  const marked = new Set<string>();
  return (segment, mine) => {
    const { id } = postOf(segment);
    if (mine || !isUnseen(segment) || marked.has(id)) return;
    marked.add(id);
    void tell(queryClient, clients, segment).catch(() => marked.delete(id));
  };
}

// The client is taken at the call: the mark belongs to the account that watched.
async function tell(queryClient: QueryClient, clients: DayClients, segment: DaySegment) {
  const { id } = postOf(segment);
  switch (segment.kind) {
    case "story":
      await clients.stories().markStoryViewed({ storyId: id });
      return patchStory(queryClient, id, (story) => ({ ...story, viewed: true }));
    case "moment":
      await clients.moments().markMomentViewed({ momentId: id });
      return patchMoment(queryClient, id, (moment) => ({ ...moment, viewed: true }));
    case "vlog":
      await clients.vlogs().markVlogViewed({ vlogId: id });
      return vlogViewed(queryClient, id);
  }
}
