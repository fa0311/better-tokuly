import { router, usePathname } from "expo-router";
import { getSharedPayloads } from "expo-sharing";
import { useEffect } from "react";

/** The chooser's route. */
export const SHARE_ROUTE = "/share";

/**
 * What was shared with Tokuly while nobody could be asked where it goes (signed out, or before a
 * switch of accounts) still waits, and the chooser opens once somebody is there. This tree starts
 * afresh for every account, so it looks once.
 *
 * A share that arrives needs nothing from here: the system opens the app with its link, and that
 * is the chooser (`#/features/web/incoming`). Watching for it as well opened a second one.
 */
export default function ShareBackground() {
  const path = usePathname();
  useEffect(() => {
    if (path !== SHARE_ROUTE && getSharedPayloads().length > 0) router.push(SHARE_ROUTE);
  }, []);
  return null;
}
