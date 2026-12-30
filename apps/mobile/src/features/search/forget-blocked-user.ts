import { forgetBlockedUserSearch } from "@tokuly/core/search/forget";
import type { ForgetBlockedUser } from "#/seams/forget-user";

/** After the viewer's block: hits they own leave every loaded result list. */
export default ((queryClient, userId) => {
  void forgetBlockedUserSearch(queryClient, userId);
}) satisfies ForgetBlockedUser;
