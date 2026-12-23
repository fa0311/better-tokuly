/** The path of an address of this instance, for the app's router (`/watch/abc?t=10`). */
export function ownLinkPath(url: string): string {
  try {
    const link = new URL(url);
    return link.pathname + link.search + link.hash;
  } catch {
    return "";
  }
}
