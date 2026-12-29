import type { SessionState } from "@tokuly/api";
import { DEFAULT_TIME_ZONE } from "../format";

/** The time zone of a session's account: its days and hours are cut there, not where the device is. */
export function sessionTimeZone(state: SessionState): string {
  return (state.status === "signedIn" && state.me.timeZone) || DEFAULT_TIME_ZONE;
}
