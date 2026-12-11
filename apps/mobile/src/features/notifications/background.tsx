import { PushNudge } from "./push-nudge";
import { useNotificationsSync } from "./sync";

/**
 * Runs while someone is signed in, on every screen: the inbox and the icon
 * badge stay live, push follows the account's choice, taps on pushes open
 * their screens, and push is asked for at the moments it fits (`PushNudge`).
 */
export default function NotificationsBackground() {
  useNotificationsSync();
  return <PushNudge />;
}
