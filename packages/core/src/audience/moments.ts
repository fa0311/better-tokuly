import { moments } from "@tokuly/api";
import type { AudienceOffer } from "./index";

export const MOMENT_FOR = {
  friends: moments.MomentAudience.FRIENDS,
  closeFriends: moments.MomentAudience.CLOSE_FRIENDS,
} satisfies AudienceOffer<moments.MomentAudience>;
