import { forgetUserStories } from "@tokuly/core/stories";
import type { ForgetUser } from "#/seams/forget-user";
import { storiesGone } from "./gone";

/** A friendship ended: their reel leaves the story tray, and a viewer that plays their stories closes. */
export default ((queryClient, userId) => {
  forgetUserStories(queryClient, userId);
  storiesGone(userId);
}) satisfies ForgetUser;
