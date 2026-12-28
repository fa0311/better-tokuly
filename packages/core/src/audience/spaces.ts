import { spaces } from "@tokuly/api";
import type { AudienceOffer } from "./index";

export const SPACE_FOR = {
  public: spaces.SpaceAudience.PUBLIC,
  friends: spaces.SpaceAudience.FRIENDS,
  invited: spaces.SpaceAudience.INVITED,
} satisfies AudienceOffer<spaces.SpaceAudience>;
