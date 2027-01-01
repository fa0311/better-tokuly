import { useRouter } from "@tanstack/react-router";
import { isOwnLink } from "@tokuly/core/links/own";
import { followLink } from "#/lib/followed-link";

/**
 * Opens a "path in the app" the server handed out (a subject's page in a
 * bookmark, a report or an activity entry). Paths on this origin go through
 * the router; anything else opens in a new tab; an empty path does nothing.
 */
export function useOpenPath(): (path: string, reopen?: () => void) => void {
  const router = useRouter();
  return (path, reopen) => {
    const trimmed = path.trim();
    if (!trimmed) return;
    let url: URL;
    try {
      url = new URL(trimmed, window.location.origin);
    } catch {
      return;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") return;
    if (!isOwnLink(url.href, window.location.origin))
      window.open(url.href, "_blank", "noopener,noreferrer");
    else followLink(router, url.pathname + url.search + url.hash, { reopen });
  };
}
