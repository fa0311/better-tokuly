import type { QueryClient } from "@tanstack/query-core";
import type { social } from "@tokuly/api";
import { type ClientSource, journal, reread } from "../query";
import { mapKeys } from "./keys";

type Friends = ClientSource<typeof social.FriendService>;

/** All of the caller's friends, every page of them. */
export async function readFriends(client: Friends, signal?: AbortSignal): Promise<social.Friend[]> {
  const friends: social.Friend[] = [];
  let cursor = "";
  do {
    const page = await client().listFriends({ page: { limit: 100, cursor } }, { signal });
    friends.push(...page.friends);
    cursor = page.page?.nextCursor ?? "";
  } while (cursor);
  return friends;
}

/** The friends the map draws, under one key in both apps. */
export const mapFriendsQuery = (client: Friends) => ({
  queryKey: mapKeys.friends,
  queryFn: ({ signal }: { signal: AbortSignal }) => readFriends(client, signal),
  staleTime: 60_000,
  persister: journal,
});

/**
 * A friend's pin was pushed (`removalSequence` as in `GeoEvent`). The map draws the pins of the
 * friends it knows, and only the side that asked is told of a new friendship: somebody accepted on
 * another device of this account shows first as the pin of a stranger, so the friends are read
 * again.
 *
 * A numbered pin of somebody unknown is of one who just became visible: the read under way may be older than the
 * friendship and is replaced. Any other is a friend's too (they began to share later), but comes
 * every few seconds: it waits for the read under way.
 */
export function friendPinTold(
  queryClient: QueryClient,
  userId: string,
  removalSequence: bigint,
): void {
  const state = queryClient.getQueryState<social.Friend[]>(mapKeys.friends);
  if (state?.data?.some((friend) => friend.user?.id === userId)) return;
  if (removalSequence === 0n && state?.fetchStatus !== "idle") return;
  void reread(queryClient, [mapKeys.friends]);
}
