import type { AccountLifecycle } from "#/seams/lifecycle";
import { clearHappenings } from "./happenings/store";
import { useLocations } from "./locations-store";
import { leaveSharing } from "./sharing";
import { endCountdown } from "./sos-store";
import { setTurf } from "./turf/store";

/**
 * Nothing more is sent for the account, and the server hears that it stopped
 * sharing from here. Its friends' positions, and what they were doing, are not
 * the next account's to see.
 */
export default {
  beforeLeave: leaveSharing,
  forget() {
    useLocations.getState().clear();
    clearHappenings();
    setTurf(false);
    endCountdown();
  },
} satisfies AccountLifecycle;
