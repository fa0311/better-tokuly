import { useQuery } from "@tanstack/react-query";
import { type chat, social } from "@tokuly/api";
import { groupTitle, isGroup, peerOf, personasQuery, type Who, whoIs } from "@tokuly/core/chat";
import { friendQueries } from "@tokuly/core/friends";
import { useCallback, useMemo } from "react";
import { useNameOf, useNewest } from "#/components/identity";
import { api, profileClient } from "#/lib/api";
import i18n from "#/lib/i18n";
import { conversationClient } from "./api";
import { useLive } from "./live";
import { useCalled } from "./secret/held";

export { matchesQuery } from "@tokuly/core/chat";

const friendClient = () => api().service(social.FriendService);

/**
 * The viewer's friends, optionally filtered by name or handle. Shares its
 * cache entry with the friends screen.
 */
export function useFriends(query = "") {
  return useQuery(friendQueries.list(friendClient, query));
}

/** Whether a person has the app open: the latest presence event, else what the friend list said. */
export function useOnline(userId: string | undefined): boolean {
  const live = useLive((state) => (userId ? state.online[userId] : undefined));
  const friends = useFriends();
  if (!userId) return false;
  return (
    live ?? friends.data?.friends.find((friend) => friend.user?.id === userId)?.online ?? false
  );
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The user ID behind a handle (`aoi`, `@aoi`) or a user ID. Rejects with USER_NOT_FOUND. */
export async function resolveUserId(handleOrUserId: string): Promise<string> {
  const value = handleOrUserId.trim();
  if (UUID.test(value)) return value;
  const { profile } = await profileClient().getProfile({
    by: { case: "handle", value: value.replace(/^@/, "") },
  });
  return profile?.user?.id ?? "";
}

/** Who the people of a conversation are now, for whatever draws or names one (`@tokuly/core/chat`). */
export function useWho(conversationId: string): Who {
  const { data } = useQuery(personasQuery(conversationClient, conversationId));
  const newest = useNewest();
  return useMemo(() => whoIs(data, newest), [data, newest]);
}

/** What a conversation is called: the group's name or its members', or the other person. */
export function useTitleOf() {
  const nameOf = useNameOf();
  const called = useCalled();
  return useCallback(
    (conversation: chat.Conversation, myId: string): string =>
      isGroup(conversation)
        ? groupTitle(i18n, called(conversation, myId), myId, (user) => nameOf({ user }))
        : nameOf({ user: peerOf(conversation, myId) }),
    [nameOf, called],
  );
}
