/**
 * What only the pages of follows go by, apart from the index that every signed-in page loads: the
 * lists of someone's follows, the reasons for a suggestion, the requests.
 */
import type { InfiniteData, QueryClient } from "@tanstack/query-core";
import { social } from "@tokuly/api";
import type { ClientSource } from "../query";
import { followKeys } from "./keys";

type Follows = ClientSource<typeof social.FollowService>;

/** The lists of someone's follows, in the order of their tabs; each has an address under `/u/<handle>/`. */
export const FOLLOW_LISTS = {
  followers: social.FollowList.FOLLOWERS,
  following: social.FollowList.FOLLOWING,
  mutuals: social.FollowList.MUTUALS,
  "known-followers": social.FollowList.KNOWN_FOLLOWERS,
} as const satisfies Record<string, social.FollowList>;

export type FollowListTab = keyof typeof FOLLOW_LISTS;

/** The tabs there are; "followed by people you follow" says nothing about the viewer's own account. */
export const followTabs = (isSelf: boolean): FollowListTab[] =>
  (Object.keys(FOLLOW_LISTS) as FollowListTab[]).filter(
    (tab) => !(isSelf && tab === "known-followers"),
  );

const SUGGESTION_REASONS = [
  "FOLLOWS_YOU",
  "FRIEND_OF_FRIEND",
  "FOLLOWED_BY_FOLLOWING",
  "POPULAR_AT_SCHOOL",
  "POPULAR_IN_COMMUNITY",
] as const;

/** Whether there are words for why someone is suggested; anything else (a future signal) is not shown. */
export const isKnownReason = (reason: string): reason is (typeof SUGGESTION_REASONS)[number] =>
  (SUGGESTION_REASONS as readonly string[]).includes(reason);

/** The requests to follow: those that wait for the viewer, or those they sent. */
export const followRequestsQuery = (client: Follows, direction: social.FollowRequestDirection) => ({
  queryKey: followKeys.requestList(direction),
  queryFn: ({ pageParam }: { pageParam: string }) =>
    client().listFollowRequests({ direction, page: { limit: 30, cursor: pageParam } }),
  initialPageParam: "",
  getNextPageParam: (last: social.ListFollowRequestsResponse) => last.page?.nextCursor || undefined,
});

/** Takes one request out of its loaded list at once (the lists are read again behind it). */
export function dropFollowRequest(
  queryClient: QueryClient,
  direction: social.FollowRequestDirection,
  requestId: string,
): void {
  queryClient.setQueryData<InfiniteData<social.ListFollowRequestsResponse>>(
    followKeys.requestList(direction),
    (data) =>
      data && {
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          requests: page.requests.filter(({ id }) => id !== requestId),
        })),
      },
  );
}
