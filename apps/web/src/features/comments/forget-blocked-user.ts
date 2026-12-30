import { forgetBlockedUserComments } from "@tokuly/core/comments/forget";
import type { ForgetBlockedUser } from "#/seams/forget-user";

/** After the viewer's block: their comments and replies leave every loaded thread. */
export default ((queryClient, userId) => {
  void forgetBlockedUserComments(queryClient, userId);
}) satisfies ForgetBlockedUser;
