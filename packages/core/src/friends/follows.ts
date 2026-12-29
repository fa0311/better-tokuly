import type { QueryClient } from "@tanstack/query-core";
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

/** Someone's follow numbers and the viewer's relation to them, with their prefs when followed. */
export const followSummaryQuery = (client: Follows, userId: string) => ({
  queryKey: followKeys.summary(userId),
  queryFn: async () =>
    (await client().getFollowSummary({ userId })).summary ??
    create(social.FollowSummarySchema, { userId }),
});
