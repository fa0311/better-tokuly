import type { social } from "@tokuly/api";
import { type ClientSource, journal } from "../query";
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
