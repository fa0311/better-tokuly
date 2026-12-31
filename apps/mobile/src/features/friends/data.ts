import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type common, identity, social } from "@tokuly/api";
import type { DecidedList } from "@tokuly/core/decided";
import {
  accountLocked,
  FOLLOW_PUSHES,
  FRIEND_PUSHES,
  followSummaryQuery,
  friendKeys,
  friendQueries,
  isStarred,
  refreshFollows,
} from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { orHeld, reread, rereadOnWelcome } from "@tokuly/core/query";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { requestAnswered } from "#/lib/announced";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { forgetBlockedUser, forgetUser } from "#/seams/forget-user";
import { relationChanged } from "#/seams/relation-changed";
import { useNewFriend } from "./new-friend";

export const friendClient = () => api().service(social.FriendService);
export const followClient = () => api().service(social.FollowService);

/** Whether the account in use is locked (鍵アカウント). */
export const useAccountLocked = (): boolean => useQuery(accountLocked(followClient)).data ?? false;

/**
 * Someone's follow numbers and the viewer's relation to them, as the web's. `card`: what the profile
 * says of them, shown until the answer is in (`read`) and when it does not come.
 */
export function useFollowSummary(userId: string | undefined, card?: social.FollowSummary) {
  const read = useQuery({
    ...followSummaryQuery(followClient, userId ?? ""),
    enabled: !!userId,
  });
  return { data: orHeld(read, () => card), read };
}

export const useFriends = (query: string) => useQuery(friendQueries.list(friendClient, query));
export const useIncomingRequests = () => useQuery(friendQueries.incoming(friendClient));
export const useOutgoingRequests = () => useQuery(friendQueries.outgoing(friendClient));
/** Whether the viewer starred a friend, who is among their 親友 then, and what stars them or takes it back, as the web's. */
export function useStar(userId: string, name: string, isFriend: boolean) {
  const queryClient = useQueryClient();
  // Unread is quiet: the star shows as not set, and setting it twice changes nothing.
  const best = useQuery({ ...friendQueries.best(friendClient), enabled: isFriend });
  const { mutate } = useMutation({
    mutationFn: (favorite: boolean) =>
      asAccount(() => friendClient().updateFriendPrefs({ userId, favorite })),
    onSuccess: (answer, favorite) => {
      if (!answer) return;
      say(FRIENDS_ANSWERS, favorite ? "friends:toast.starred" : "friends:toast.unstarred", {
        name,
      });
      return queryClient.invalidateQueries({ queryKey: friendKeys.all });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "friends" })),
  });
  return [isStarred(best.data, userId), mutate] as const;
}
export const useMyInvite = () => useQuery(friendQueries.invite(friendClient));

/**
 * A request or an answer, as the account that tapped (`asAccount`: what comes
 * back after another account took over is not shown). After it everything
 * social is read again (`friendKeys.all`).
 */
function useSocialMutation<T, R>(
  run: (input: T) => Promise<R>,
  done: (input: T, result: R) => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => asAccount(() => run(input)),
    onSuccess: (result, input) => {
      if (result !== undefined) done(input, result);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "friends" })),
    onSettled: () => queryClient.invalidateQueries({ queryKey: friendKeys.all }),
  });
}

/** `asked`: the list the request is in, which keeps its place. */
export function useRespond(asked: DecidedList<social.FriendRequest>) {
  const { t } = useTranslation("friends");
  const queryClient = useQueryClient();
  const next = useNewFriend();
  return useSocialMutation(
    ({ request, accept }: { request: social.FriendRequest; accept: boolean }) =>
      asked.hold(friendClient().respondFriendRequest({ requestId: request.id, accept }), request),
    ({ request, accept }, { friend }) => {
      requestAnswered("friend", request.from?.id);
      asked.decide(request, t(accept ? "toast.accepted" : "requests.declined"));
      if (!accept) return;
      relationChanged(queryClient);
      say(FRIENDS_ANSWERS, "friends:toast.accepted", {}, { ...next(request.from, friend?.reach) });
    },
  );
}

export function useCancelRequest(asked: DecidedList<social.FriendRequest>) {
  const { t } = useTranslation("friends");
  return useSocialMutation(
    (request: social.FriendRequest) =>
      asked.hold(friendClient().cancelFriendRequest({ requestId: request.id }), request),
    (request) => {
      asked.decide(request, t("toast.cancelled"));
      say(FRIENDS_ANSWERS, "friends:toast.cancelled");
    },
  );
}

export function useSendRequest() {
  const queryClient = useQueryClient();
  const next = useNewFriend();
  return useSocialMutation(
    // `inviteCode`: the person's QR code or invite link, which lets the
    // request through whatever their request settings (met in person).
    (target: { user: common.UserSummary; source: social.FriendSource; inviteCode?: string }) =>
      friendClient().sendFriendRequest({
        target: { case: "userId", value: target.user.id },
        source: target.source,
        inviteCode: target.inviteCode ?? "",
      }),
    // A request to someone who had asked first makes friends at once.
    ({ user }, result) => {
      requestAnswered("friend", user.id);
      if (result.relationship === identity.Relationship.FRIENDS) {
        relationChanged(queryClient);
        say(FRIENDS_ANSWERS, "friends:toast.accepted", {}, { ...next(user) });
      } else say(FRIENDS_ANSWERS, "friends:toast.sent");
    },
  );
}

/** Takes back the request to somebody, where it is no row of a list: on their invite. */
export const useTakeBackRequest = () =>
  useSocialMutation(
    (userId: string) => friendClient().cancelFriendRequest({ toUserId: userId }),
    () => say(FRIENDS_ANSWERS, "friends:toast.cancelled"),
  );

/**
 * Requests arrive and are answered while the app is open: the lists follow
 * the pushes, and a new connection reads them again. A friendship that ended
 * (unfriended, blocked, or the account was deleted, by either side) takes
 * that person out of every feature at once (`#/seams/forget-user`).
 */
export function useFriendsSync(): void {
  const queryClient = useQueryClient();
  useEffect(() => {
    const client = realtime();
    // What changed before the connection was up, or while it was down, was not announced.
    const offWelcome = rereadOnWelcome(queryClient, client, [friendKeys.all]);
    const off = client.onFrame((frame) => {
      if (frame.topic || frame.body.case !== "social") return;
      const event = frame.body.value.event;
      if (event.case === "friendRemovedUserId") forgetUser(queryClient, event.value);
      else if (event.case === "blockedUserId") forgetBlockedUser(queryClient, event.value);
      if (event.case === "friendRequestAccepted" || event.case === "followRequestApproved")
        relationChanged(queryClient);
      if (FRIEND_PUSHES.has(event.case ?? "")) void reread(queryClient, [friendKeys.all]);
      else if (FOLLOW_PUSHES.has(event.case ?? "")) void refreshFollows(queryClient);
    });
    client.start();
    return () => {
      off();
      offWelcome();
    };
  }, [queryClient]);
}
