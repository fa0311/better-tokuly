import { useInfiniteQuery } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import { feedKeys } from "@tokuly/core/feed";
import { api } from "#/lib/api";

export const activityClient = () => api().service(feed.ActivityService);

const PAGE_SIZE = 30;
const page = (cursor: string) => ({ cursor, limit: PAGE_SIZE });
const next = (last: { page?: { nextCursor: string } }) => last.page?.nextCursor || undefined;

/** The activity list on a profile, as far as the viewer may see it. */
export const useUserActivity = (userId: string) =>
  useInfiniteQuery({
    queryKey: feedKeys.user(userId),
    queryFn: ({ pageParam }) =>
      activityClient().listUserActivity({ userId, page: page(pageParam) }),
    initialPageParam: "",
    getNextPageParam: next,
  });

/** The viewer's own log: everything they did, private entries included. */
export const useMyActivity = (kindPrefix: string, enabled = true) =>
  useInfiniteQuery({
    enabled,
    queryKey: feedKeys.mine(kindPrefix),
    queryFn: ({ pageParam }) =>
      activityClient().listMyActivity({ kindPrefix, page: page(pageParam) }),
    initialPageParam: "",
    getNextPageParam: next,
  });

/** What the viewer's friends have been doing, bursts collapsed into one card. */
export const useFriendsActivity = (kindPrefix: string) =>
  useInfiniteQuery({
    queryKey: feedKeys.friends(kindPrefix),
    queryFn: ({ pageParam }) =>
      activityClient().listFriendsActivity({ kindPrefix, page: page(pageParam) }),
    initialPageParam: "",
    getNextPageParam: next,
  });
