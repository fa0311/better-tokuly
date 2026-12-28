import type { SignOutCleanup } from "#/seams/sign-out";
import { clearHappenings } from "./happenings-store";

/** What friends were doing leaves with the account. Their pins: `useFriendPositionsHousekeeping`. */
export default {
  forget: clearHappenings,
} satisfies SignOutCleanup;
