import { forgetBlockedUserNotes } from "@tokuly/core/notes/forget";
import type { ForgetBlockedUser } from "#/seams/forget-user";

/** After the viewer's block: they leave who liked or renoted a note. */
export default ((queryClient, userId) => {
  forgetBlockedUserNotes(queryClient, userId);
}) satisfies ForgetBlockedUser;
