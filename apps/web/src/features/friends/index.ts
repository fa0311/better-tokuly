/**
 * What the friends feature shares: the ties to a person, as `RelationButton`s
 * (`#/components/relation-button`), and the person's own entries of a more menu.
 *
 *   <FriendButton user={user} relationship={profile.relationship} />   // ともだちになる / 申請中 / ともだち
 *   <FollowButton user={user} relation={summary.relation} />           // フォロー / フォロー中 / 相互フォロー
 *   const menu = useFriendMenu(user, relationship);                    // メッセージ, ともだちから削除, ブロック
 */
import { onDemand } from "#/components/on-demand";

export { FollowButton, ProfileFollowButton } from "./follow-button";
export { FollowSuggestions } from "./follow-suggestions";
export { FriendButton, friendState, useFriendMenu } from "./friend-button";

/** My invite as a QR code, to copy or share. Its code (the QR encoder) loads where it is shown. */
export const InviteCard = onDemand(
  () => import("./invite-card").then((module) => module.InviteCard),
  "notice",
  "spinner",
);
