/** The in-app route that shows `path` (a path of the web app) in the web view. */
export function webScreenHref(path: string): string {
  return `/web?path=${encodeURIComponent(path)}`;
}

/** Whether a route of the app is the web view, not a screen of its own. */
export const isWebScreen = (href: string): boolean => href.startsWith("/web?");
