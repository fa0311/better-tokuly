import { router, usePathname } from "expo-router";
import { useIncomingShare } from "expo-sharing";
import { useEffect } from "react";

/** The chooser's route. */
export const SHARE_ROUTE = "/share";

/**
 * Something shared with Tokuly opens the chooser, whatever was on screen: the system starts the
 * app at its usual place when it was already running, and after a sign-in or an account switch
 * what was shared is still waiting.
 */
export default function ShareBackground() {
  const { sharedPayloads } = useIncomingShare();
  const path = usePathname();
  const waiting = sharedPayloads.length > 0;
  // Only a share that arrives opens it: leaving the chooser lets what was shared go.
  // biome-ignore lint/correctness/useExhaustiveDependencies: not on every navigation.
  useEffect(() => {
    if (waiting && path !== SHARE_ROUTE) router.push(SHARE_ROUTE);
  }, [waiting]);
  return null;
}
