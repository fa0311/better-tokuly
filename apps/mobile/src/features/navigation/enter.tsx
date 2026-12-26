import { type Href, router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { backIntoApp } from "./tabs-under";

/**
 * On to `href` from a route that lies beside the signed-in app (`/`, the signed-out screens,
 * `+not-found`), instead of a `Redirect`. An address opened while the app is up puts such a route
 * over it, and a `Redirect` there would open a second signed-in app over the first: two sets of
 * tabs, whose bar moves the one below.
 */
export function Enter({ href }: { href: string }) {
  useFocusEffect(
    useCallback(() => {
      if (!backIntoApp(href)) router.replace(href as Href);
    }, [href]),
  );
  return null;
}
