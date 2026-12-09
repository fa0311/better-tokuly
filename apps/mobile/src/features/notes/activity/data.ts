import { useInfiniteQuery } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import { api } from "#/lib/api";

export const activityClient = () => api().service(feed.ActivityService);

/** Query keys of the activity log, as the web's `feedKeys`. */
export const activityKeys = {
  all: ["feed", "activity"] as const,
  mine: (kindPrefix: string) => ["feed", "activity", "mine", kindPrefix] as const,
  friends: (kindPrefix: string) => ["feed", "activity", "friends", kindPrefix] as const,
  user: (userId: string) => ["feed", "activity", "user", userId] as const,
  preferences: ["feed", "preferences"] as const,
};

const PAGE_SIZE = 30;
const page = (cursor: string) => ({ cursor, limit: PAGE_SIZE });
const next = (last: { page?: { nextCursor: string } }) => last.page?.nextCursor || undefined;

/** The activity list on a profile, as far as the viewer may see it. */
export const useUserActivity = (userId: string) =>
  useInfiniteQuery({
    queryKey: activityKeys.user(userId),
    queryFn: ({ pageParam }) =>
      activityClient().listUserActivity({ userId, page: page(pageParam) }),
    initialPageParam: "",
    getNextPageParam: next,
  });

/** The viewer's own log: everything they did, private entries included. */
export const useMyActivity = (kindPrefix: string) =>
  useInfiniteQuery({
    queryKey: activityKeys.mine(kindPrefix),
    queryFn: ({ pageParam }) =>
      activityClient().listMyActivity({ kindPrefix, page: page(pageParam) }),
    initialPageParam: "",
    getNextPageParam: next,
  });

/** What the viewer's friends have been doing, bursts collapsed into one card. */
export const useFriendsActivity = (kindPrefix: string) =>
  useInfiniteQuery({
    queryKey: activityKeys.friends(kindPrefix),
    queryFn: ({ pageParam }) =>
      activityClient().listFriendsActivity({ kindPrefix, page: page(pageParam) }),
    initialPageParam: "",
    getNextPageParam: next,
  });
