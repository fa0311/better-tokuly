import type { SignOutCleanup } from "#/seams/sign-out";
import { clearHappenings } from "./happenings-store";
import { setTurf } from "./turf-store";

/** What friends were doing leaves with the account. Their pins: `useFriendPositionsHousekeeping`. */
export default {
  forget: () => {
    clearHappenings();
    setTurf(false);
  },
} satisfies SignOutCleanup;
