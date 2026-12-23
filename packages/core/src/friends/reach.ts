import { errorReason, type identity } from "@tokuly/api";
import { summaryFromProfile } from "./follows";

/**
 * Whether a profile offers a friend request. The server decides both a follow and a friend request
 * by its reach policy, and refuses a request wherever it does not take the follow
 * (`FollowRelation.may_follow`: an adult and a minor who share no friend), so what a tap would be
 * refused for is known before it. A person's own setting is not: `friendRequestRefused` says that.
 */
export function friendRequestOffered(profile: identity.Profile): boolean {
  return summaryFromProfile(profile)?.relation?.mayFollow !== false;
}

/**
 * The server does not take a friend request from the viewer. A QR code or an invite link still
 * works between people who know each other, so clients say that instead of the bare refusal.
 */
export function friendRequestRefused(error: unknown): boolean {
  return errorReason(error) === "FRIEND_REQUESTS_RESTRICTED";
}
