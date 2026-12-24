import { errorReason } from "@tokuly/api";

/**
 * The person's own setting takes no friend request from the viewer. What works between people who
 * know each other is offered then: a QR code or an invite link.
 */
export function friendRequestRefused(error: unknown): boolean {
  return errorReason(error) === "FRIEND_REQUESTS_RESTRICTED";
}
