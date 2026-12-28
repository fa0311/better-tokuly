import type { common, identity, social } from "@tokuly/api";
import type { ClientSource } from "../query";
import { circleKeys, friendKeys } from "./keys";

type Friends = ClientSource<typeof social.FriendService>;
type Circles = ClientSource<typeof social.CircleService>;

/** Somebody the people picker offers, and what is known of the tie to them. */
export interface PickablePerson {
  user: common.UserSummary;
  /** What the viewer calls them. */
  nickname?: string;
  online?: boolean;
  friend?: boolean;
  follower?: boolean;
  /** Whether the viewer may write to them and call them, where the answer says. */
  reach?: common.PersonReach;
  /** In what they are picked for already: shown ticked, not to be picked again. */
  taken?: boolean;
}

/** Where a people picker's rows come from: pages of an answer to what is typed. */
export interface PeopleSource {
  key(query: string): readonly unknown[];
  page(
    query: string,
    cursor: string,
  ): Promise<{ people: PickablePerson[]; next: string | undefined }>;
}

/** The viewer's friends, by name, handle or the nickname given to them. */
export const friendsToPick = (client: Friends): PeopleSource => ({
  key: friendKeys.pick,
  page: async (query, cursor) => {
    const { friends, page } = await client().listFriends({ query, page: { limit: 100, cursor } });
    return {
      people: friends.flatMap(({ user, nickname, online, reach }) =>
        user ? [{ user, nickname, online, reach, friend: true }] : [],
      ),
      next: page?.nextCursor || undefined,
    };
  },
});

/** Who can be put into a circle: friends and followers. */
export const circleCandidatesToPick = (client: Circles, circleId: string): PeopleSource => ({
  key: (query) => circleKeys.candidates(circleId, query),
  page: async (query, cursor) => {
    const { candidates, page } = await client().listCircleCandidates({
      circleId,
      query,
      page: { limit: 30, cursor },
    });
    return {
      people: candidates.flatMap(({ user, friend, follower, member }) =>
        user ? [{ user, friend, follower, taken: member }] : [],
      ),
      next: page?.nextCursor || undefined,
    };
  },
});

/** People at hand already, found by name, handle or nickname on the device. */
export const peopleAtHand = (name: string, people: readonly PickablePerson[]): PeopleSource => ({
  key: (query) => [...friendKeys.pick(query), name, people.map(({ user }) => user.id)],
  page: async (query) => {
    const typed = query.toLowerCase();
    return {
      people: people.filter(({ user, nickname = "" }) =>
        [nickname, user.displayName, user.handle].some((is) => is.toLowerCase().includes(typed)),
      ),
      next: undefined,
    };
  },
});

/** Hands over who was picked in as many calls as the contract needs for them (`most` in one). */
export async function inParts<T>(
  picked: readonly common.UserSummary[],
  most: number,
  send: (userIds: string[]) => Promise<T>,
): Promise<T | undefined> {
  let last: T | undefined;
  for (let at = 0; at < picked.length; at += most)
    last = await send(picked.slice(at, at + most).map(({ id }) => id));
  return last;
}

/** The query options of a source's pages, for each app's `useInfiniteQuery`. */
export const peoplePages = (source: PeopleSource, query: string) => ({
  queryKey: source.key(query),
  queryFn: ({ pageParam }: { pageParam: string }) => source.page(query, pageParam),
  initialPageParam: "",
  getNextPageParam: (last: { next: string | undefined }) => last.next,
  staleTime: 60_000,
});

/** Whoever else a search for everybody found: not those listed as friends, the viewer only if `withMe`. */
export function othersFound(
  found: identity.SearchUsersResponse | undefined,
  friends: readonly PickablePerson[],
  myId: string | undefined,
  withMe = false,
): PickablePerson[] {
  const listed = new Set(friends.map(({ user }) => user.id));
  return (found?.results ?? []).flatMap(({ user, reach }) =>
    user && !listed.has(user.id) && (withMe || user.id !== myId) ? [{ user, reach }] : [],
  );
}

/**
 * Who is picked after a tap on `user`: let go if they were picked, alone with `single`, added
 * otherwise. `null`: as many are picked as may be (`limit`).
 */
export function pickedAfter(
  picked: readonly common.UserSummary[],
  user: common.UserSummary,
  { single, limit }: { single?: boolean; limit?: number },
): common.UserSummary[] | null {
  if (picked.some(({ id }) => id === user.id)) return picked.filter(({ id }) => id !== user.id);
  if (single) return [user];
  return limit !== undefined && picked.length >= limit ? null : [...picked, user];
}
