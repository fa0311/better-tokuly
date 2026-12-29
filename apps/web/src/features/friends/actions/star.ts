import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { friendKeys, friendQueries, isStarred } from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { toast } from "sonner";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";

const client = () => api().service(social.FriendService);

/** Whether the viewer starred a friend, who is among their 親友 then, and what stars them or takes it back. */
export function useStar(userId: string, name: string, isFriend: boolean) {
  const queryClient = useQueryClient();
  // Unread is quiet: the star shows as not set, and setting it twice changes nothing.
  const best = useQuery({ ...friendQueries.best(client), enabled: isFriend });
  const { mutate } = useMutation({
    mutationFn: (favorite: boolean) => client().updateFriendPrefs({ userId, favorite }),
    onSuccess: (_, favorite) => {
      say(FRIENDS_ANSWERS, favorite ? "friends:toast.starred" : "friends:toast.unstarred", {
        name,
      });
      return queryClient.invalidateQueries({ queryKey: friendKeys.all });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "friends" })),
  });
  return [isStarred(best.data, userId), mutate] as const;
}
