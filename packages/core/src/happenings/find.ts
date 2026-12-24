import type { QueryClient } from "@tanstack/query-core";
import { type engagement, type feed, isNotFound, type moments } from "@tokuly/api";
import { postSubject } from "../engagement/subjects";
import type { PostRef } from "../map/address";
import { mapKeys } from "../map/keys";
import { momentQueries } from "../moments";
import { type ClientSource, journal } from "../query";
import type { Listing } from "./listing";
import type { Happening, Point } from "./model";
import { entryHappening, listedHappenings, momentHappenings, type Standing } from "./sources";

/**
 * One post on the viewer's map, for the link that leads to it there and for the card that shows it.
 * Whether it is on it, and where, is the server's word each time it is asked, however old it is:
 * the ID of its place (`SubjectEngagement.where_id`), then the entry of the map's own list there.
 */

/** The services a post's place on the map is asked of. */
export interface PostClients {
  engagement: ClientSource<typeof engagement.EngagementService>;
  happenings: ClientSource<typeof feed.HappeningService>;
  moments: ClientSource<typeof moments.MomentService>;
}

/** A post on the map, and where the map goes to show it. */
export interface FoundPost {
  post: PostRef;
  thing: Happening;
  point: Point;
}

/**
 * The entry of a post, as a listing: what takes a thing off the map (`./listing`) takes it out of
 * this one too. Moments have none: they carry their place themselves (`momentQueries.moment`).
 */
export const postListing = (clients: PostClients, { kind, id }: PostRef) => ({
  queryKey: mapKeys.happeningsIn(`post:${kind}:${id}`),
  queryFn: async ({ signal }: { signal: AbortSignal }): Promise<Listing> => {
    const { engagements } = await clients
      .engagement()
      .batchGetEngagement({ subjects: [postSubject(kind, id)] }, { signal });
    const whereId = engagements[0]?.whereId;
    if (!whereId) return [];
    const { happenings } = await clients.happenings().listHappenings({ whereId }, { signal });
    return happenings;
  },
  persister: journal,
  staleTime: 60_000,
});

/** The post in its listing; `null` when it is not on the map (any more). */
export function postIn(listing: Listing, id: string, standing: Standing): FoundPost | null {
  const entry = listing.find(({ activity }) => activity?.subject?.id === id);
  const point = entry?.activity?.where?.point;
  if (!entry || !point) return null;
  // A stream that is over is nothing on the layer, but still where it was.
  const thing = listedHappenings([entry], standing)[0] ?? entryHappening(entry.activity);
  return thing?.post
    ? { post: thing.post, thing, point: { lat: point.lat, lng: point.lng } }
    : null;
}

/** The moment where it was taken; `null` without a place the viewer may know. */
export function momentOnMap(moment: moments.Moment | undefined): FoundPost | null {
  const [thing] = moment ? momentHappenings([moment]) : [];
  return thing?.post && thing.at !== "pin" ? { post: thing.post, thing, point: thing.at } : null;
}

/**
 * The post as the viewer's map has it right now; `null` when it is not on it: deleted, taken off,
 * or never theirs to see there. The server tells these no more apart than the apps do.
 */
export async function findPost(
  queryClient: QueryClient,
  clients: PostClients,
  post: PostRef,
  standing: Standing,
): Promise<FoundPost | null> {
  if (post.kind !== "moment") {
    const listing = await queryClient.fetchQuery({ ...postListing(clients, post), staleTime: 0 });
    return postIn(listing, post.id, standing);
  }
  try {
    return momentOnMap(
      await queryClient.fetchQuery({
        ...momentQueries.moment(clients.moments, post.id),
        staleTime: 0,
      }),
    );
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}
