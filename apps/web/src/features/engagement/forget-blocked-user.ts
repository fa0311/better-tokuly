import { forgetBlockedUserReactions } from "@tokuly/core/engagement/forget";
import type { ForgetBlockedUser } from "#/seams/forget-user";

/** After the viewer's block: they leave who reacted. */
export default ((queryClient, userId) => {
  void forgetBlockedUserReactions(queryClient, userId);
}) satisfies ForgetBlockedUser;
