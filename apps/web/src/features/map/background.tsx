import { useFriendPositionsHousekeeping } from "./friend-positions";
import { useOwnLocationReporting } from "./own-location";
import { SosHost } from "./sos-host";

/**
 * Runs on every page while someone is signed in:
 * - this device keeps sharing its position with friends, not only while the
 *   map is on screen — once the signed-in account has said yes here;
 * - friends' positions leave memory the moment they should (someone is no
 *   longer a friend; the account signs out);
 * - an SOS on its way goes out.
 */
export default function MapBackground() {
  useOwnLocationReporting();
  useFriendPositionsHousekeeping();
  return <SosHost />;
}
