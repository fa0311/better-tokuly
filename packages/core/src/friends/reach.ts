import { errorReason } from "@tokuly/api";

/**
 * The server does not take a friend request from the viewer, for the person's own setting or for
 * their age: it does not say which, and neither do clients. So nothing on a screen differs before
 * the tap (a button missing from some profiles would tell an adult who is a minor), and after it
 * they say what works between people who know each other: a QR code or an invite link.
 */
export function friendRequestRefused(error: unknown): boolean {
  return errorReason(error) === "FRIEND_REQUESTS_RESTRICTED";
}
