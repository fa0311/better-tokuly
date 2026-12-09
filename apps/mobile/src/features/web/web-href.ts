/** The in-app route that shows `path` (a path of the web app) in the web view. */
export function webScreenHref(path: string): string {
  return `/web?path=${encodeURIComponent(path)}`;
}
