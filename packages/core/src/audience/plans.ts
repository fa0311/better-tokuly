import { plans } from "@tokuly/api";
import type { AudienceOffer } from "./index";

export const FREE_FOR = {
  friends: plans.FreeAudience.FRIENDS,
  bestFriends: plans.FreeAudience.BEST_FRIENDS,
  chosen: plans.FreeAudience.CHOSEN,
} satisfies AudienceOffer<plans.FreeAudience>;

/** Pinned to the profile, a countdown is seen by every friend. */
export const COUNTDOWN_FOR = {
  friends: plans.CountdownSharing.PROFILE,
  chosen: plans.CountdownSharing.CHOSEN,
  private: plans.CountdownSharing.PRIVATE,
} satisfies AudienceOffer<plans.CountdownSharing>;
