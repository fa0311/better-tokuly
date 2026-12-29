import type { InfiniteData, QueryClient } from "@tanstack/query-core";
import { create, type identity, social } from "@tokuly/api";
import { federationKeys } from "../federation";
import { profileKeys } from "../profile/keys";
import type { ClientSource } from "../query";
import { followKeys } from "./keys";

type Follows = ClientSource<typeof social.FollowService>;

/** The profile card the social domain attaches: `social.follow` (counts and the viewer's relation). */
export const FOLLOW_CARD = "social.follow";

const STATES: Record<string, social.FollowState> = {
  NONE: social.FollowState.NONE,
  FOLLOWING: social.FollowState.FOLLOWING,
  REQUESTED: social.FollowState.REQUESTED,
};

/** What a profile's `social.follow` card says, as a summary (until the real one has loaded). */
export function summaryFromProfile(profile: identity.Profile): social.FollowSummary | undefined {
  const card = profile.cards.find((candidate) => candidate.kind === FOLLOW_CARD);
  if (!card || !profile.user) return undefined;
  const data = card.data;
  return create(social.FollowSummarySchema, {
    userId: profile.user.id,
    followerCount: Number(data.follower_count) || 0,
    followingCount: Number(data.following_count) || 0,
    locked: data.locked === "true",
    knownFollowerCount: Number(data.known_follower_count) || 0,
    relation: {
      following: STATES[data.following ?? ""] ?? social.FollowState.NONE,
      followsYou: data.follows_you === "true",
    },
  });
}

/**
 * After a follow, an unfollow or an answer: every count and list re-reads, profiles too, and the
 * followers on other servers.
 */
export function refreshFollows(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: followKeys.all }),
    queryClient.invalidateQueries({ queryKey: profileKeys.profiles }),
    queryClient.invalidateQueries({ queryKey: federationKeys.followers }),
    queryClient.invalidateQueries({ queryKey: federationKeys.settings }),
  ]);
}

export const isCloseFriends = (circle: social.Circle) =>
  circle.kind === social.CircleKind.CLOSE_FRIENDS;

/** Whether a profile has no follow button: its account moved to another one, and the viewer has no follow to end. */
export function takesNoFollow(profile: identity.Profile, summary: social.FollowSummary): boolean {
  const state = summary.relation?.following ?? social.FollowState.NONE;
  return (
    profile.movedTo !== undefined &&
    state !== social.FollowState.FOLLOWING &&
    state !== social.FollowState.REQUESTED
  );
}

/** How long someone followed can be muted for, in seconds (0 = until unmuted); named by `follows:sheet.muteFor`. */
export const FOLLOW_MUTES = [
  { key: "hour", seconds: 3600 },
  { key: "day", seconds: 86_400 },
  { key: "week", seconds: 604_800 },
  { key: "forever", seconds: 0 },
] as const;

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

/** Someone's follow numbers and the viewer's relation to them, with their prefs when followed. */
export const followSummaryQuery = (client: Follows, userId: string) => ({
  queryKey: followKeys.summary(userId),
  queryFn: async () =>
    (await client().getFollowSummary({ userId })).summary ??
    create(social.FollowSummarySchema, { userId }),
});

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
