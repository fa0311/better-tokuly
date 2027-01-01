import type { QueryClient, QueryKey } from "@tanstack/query-core";
import {
  Code,
  ConnectError,
  type chat,
  type geo,
  type plans,
  type social,
  type spaces,
} from "@tokuly/api";
import { personId } from "../chat/person";
import { dropQuery } from "../drops/queries";
import type { FoundPost } from "../happenings/find";
import { planQueries } from "../plans/queries";
import { type ClientSource, everyPage, pushAfter } from "../query";
import { spacesQueries } from "../spaces/queries";
import { type MapPoint, type MapSubject, type PostRef, pointOf, postOf } from "./address";
import { readFriends } from "./friends";
import { readGatherings } from "./gatherings";
import { mapKeys } from "./keys";
import { type ActiveSos, readActiveSos, type SosClient } from "./sos";

/** What the map opens for a subject. */
export type FoundSubject =
  /** A friend; `sos` is the running one the link was about. */
  | { kind: "friend"; userId: string; sos?: geo.Sos }
  /** A friend to meet halfway: the first one picked. */
  | { kind: "meet"; userId: string }
  /** What a friend, or the viewer, did lately. */
  | { kind: "reel"; userId: string }
  /** The viewer's own SOS: the panel that ends it. */
  | { kind: "mySos" }
  | { kind: "gathering"; gathering: geo.Gathering }
  /** The viewer's friends in a group chat, a room or a call. Whether each has a pin is what the map knows anyway. */
  | { kind: "group"; userIds: string[] }
  | { kind: "place"; place: geo.Place }
  | ({ kind: "post" } & FoundPost)
  | { kind: "plan"; plan: plans.Plan; point: MapPoint }
  | { kind: "drop"; drop: geo.Drop; point: MapPoint }
  | { kind: "at"; point: MapPoint; name?: string };

/** The services a subject is asked of. */
export interface SubjectClients {
  safety(): SosClient;
  locations: ClientSource<typeof geo.LocationService>;
  places: ClientSource<typeof geo.PlaceService>;
  plans: ClientSource<typeof plans.PlanService>;
  drops: ClientSource<typeof geo.DropService>;
  friends: ClientSource<typeof social.FriendService>;
  conversations: ClientSource<typeof chat.ConversationService>;
  spaces: ClientSource<typeof spaces.SpaceService>;
  /** A post where the viewer's map has it (`findPost` of `../happenings`, with the app's own answers). */
  post(post: PostRef): Promise<FoundPost | null>;
}

/**
 * The subject as the server answers at the moment the link is opened. `null`
 * when it is over, does not exist or is not this account's to see: the server
 * does not tell these apart, and neither do the apps. Without an answer, one the
 * map already shows is still found; otherwise the failure is thrown.
 */
export async function findSubject(
  queryClient: QueryClient,
  clients: SubjectClients,
  { kind, id, name }: MapSubject,
  viewerId: string | undefined,
): Promise<FoundSubject | null> {
  switch (kind) {
    case "sos": {
      const sos = await ask<ActiveSos, geo.Sos>(
        queryClient,
        mapKeys.sos,
        () => readActiveSos(clients.safety()),
        ({ mine, friends }) => [mine, ...friends].find((entry) => entry?.id === id),
      );
      if (!sos?.user) return null;
      if (sos.user.id === viewerId) return { kind: "mySos" };
      return { kind: "friend", userId: sos.user.id, sos };
    }
    case "friend":
    case "meet":
    case "reel": {
      if (kind === "reel" && id === viewerId) return { kind, userId: id };
      const friend = await ask<social.Friend[], social.Friend>(
        queryClient,
        mapKeys.friends,
        () => readFriends(clients.friends),
        (friends) => friends.find(({ user }) => user?.id === id),
      );
      return friend ? { kind, userId: id } : null;
    }
    case "gathering": {
      const gathering = await ask<geo.Gathering[], geo.Gathering>(
        queryClient,
        mapKeys.gatherings,
        () => readGatherings(clients.locations),
        (gatherings) => gatherings.find((entry) => entry.id === id),
      );
      return gathering ? { kind, gathering } : null;
    }
    case "group": {
      const read = everyPage(async (cursor) => {
        const { members, page } = await clients
          .conversations()
          .listMembers({ conversationId: id, page: { cursor, limit: 100 } });
        return { items: members, next: page?.nextCursor };
      });
      const [members, friends] = await Promise.all([
        ifThere(read),
        ask<social.Friend[], social.Friend[]>(
          queryClient,
          mapKeys.friends,
          () => readFriends(clients.friends),
          (friends) => friends,
        ),
      ]);
      const known = new Set(friends?.map(({ user }) => user?.id));
      const userIds = (members ?? []).flatMap(({ user }) =>
        known.has(personId(user)) ? [personId(user) ?? ""] : [],
      );
      return userIds.length > 0 ? { kind, userIds } : null;
    }
    case "room": {
      const { queryKey, queryFn } = spacesQueries.together(clients.spaces);
      const room = await ask<spaces.TogetherPlace[], spaces.TogetherPlace>(
        queryClient,
        queryKey,
        queryFn,
        (places) => places.find((place) => place.id === id),
      );
      const userIds = (room?.people ?? []).flatMap(({ user, friend }) =>
        friend && user ? [user.id] : [],
      );
      return userIds.length > 0 ? { kind: "group", userIds } : null;
    }
    case "place": {
      const place = (await ifThere(clients.places().getPlace({ placeId: id })))?.place;
      return place?.center ? { kind, place } : null;
    }
    case "post": {
      const post = postOf(id);
      const found = post && (await clients.post(post));
      return found && { kind, ...found };
    }
    case "plan": {
      const query = { ...planQueries.plan(clients.plans, id), staleTime: 0 };
      const plan = await ifThere(queryClient.fetchQuery(query));
      const at = plan?.place?.location;
      return plan && at ? { kind, plan, point: { lat: at.lat, lng: at.lng } } : null;
    }
    case "drop": {
      const query = { ...dropQuery(clients.drops, id), staleTime: 0 };
      const drop = await ifThere(queryClient.fetchQuery(query));
      const point = drop?.where?.point;
      return drop && point ? { kind, drop, point: { lat: point.lat, lng: point.lng } } : null;
    }
    case "at": {
      const point = pointOf(id);
      return point && { kind, point, ...(name && { name }) };
    }
  }
}

/** A refused ID is one that names nothing. */
const NOT_THERE: ReadonlySet<Code> = new Set([
  Code.NotFound,
  Code.PermissionDenied,
  Code.InvalidArgument,
]);

/** The answer, or `null` when there is nothing of that ID for this account. */
async function ifThere<T>(answer: Promise<T>): Promise<T | null> {
  try {
    return await answer;
  } catch (error) {
    if (error instanceof ConnectError && NOT_THERE.has(error.code)) return null;
    throw error;
  }
}

/**
 * Looks for a subject in a list the map holds, read anew. It is a request of its
 * own, because the query's may be cancelled by a reread at any moment (a
 * connection that comes up); what it answers is what the map shows from then on.
 */
async function ask<T, S>(
  queryClient: QueryClient,
  key: QueryKey,
  read: () => Promise<T>,
  among: (list: T) => S | undefined,
): Promise<S | undefined> {
  let answer: T | undefined;
  try {
    await pushAfter<T>(queryClient, key, async () => {
      const list = await read();
      answer = list;
      // On a cold start the map has not read it yet: what opens is there at once.
      if (queryClient.getQueryData(key) === undefined) queryClient.setQueryData(key, list);
      return () => list as NonNullable<T>;
    });
  } catch (error) {
    const held = queryClient.getQueryData<T>(key);
    const shown = held === undefined ? undefined : among(held);
    if (shown) return shown;
    throw error;
  }
  return answer === undefined ? undefined : among(answer);
}
