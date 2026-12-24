import { useMapSync } from "./data";
import { useOwnLocationSharing } from "./sharing";
import { SosCountdown } from "./sos";

/**
 * Runs while someone is signed in, on every screen: friends' pins stay
 * current, this device shares its position once the account said yes, and an SOS
 * on its way goes out.
 */
export default function MapBackground() {
  useMapSync();
  useOwnLocationSharing();
  return <SosCountdown />;
}
