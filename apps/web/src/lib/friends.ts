import { useQuery } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { api } from "#/lib/api";

/**
 * Every friend of the caller, for the pickers (one cache for every area's picker). Kept apart from
 * the picker (`components/friend-picker.tsx`): the areas' data modules use it, and the background
 * features load those, which must not bring the picker's dialog into every signed-in page.
 */
export function useAllFriends(enabled = true) {
  return useQuery({
    queryKey: ["social", "friends", "all"],
    queryFn: async () => {
      const friends: social.Friend[] = [];
      let cursor = "";
      do {
        const page = await api()
          .service(social.FriendService)
          .listFriends({ page: { limit: 100, cursor } });
        friends.push(...page.friends);
        cursor = page.page?.nextCursor ?? "";
      } while (cursor);
      return friends;
    },
    staleTime: 60_000,
    enabled,
  });
}
