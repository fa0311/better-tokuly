import type { notify } from "@tokuly/api";
import { isSaidHere } from "./said-here";

/** Where the inbox is, in both apps. */
const INBOX_PATH = "/notifications";

/**
 * Kinds an area celebrates by itself the moment they happen (`quest/live.ts`: the badge's card, or
 * its own toast). A second toast said the same thing at the same time and covered the page; the
 * inbox still keeps the entry.
 */
const CELEBRATED_BY_ITS_AREA = new Set(["quest.badge"]);

/**
 * Whether a new notification deserves a toast: not when its producer asked
 * for no push (`silent`), not while the inbox itself is on screen (the entry
 * appears there), not for something already read on another device, not
 * while nobody is looking (push covers that), and not when its area or what is open says it itself.
 */
export function shouldAnnounce(
  received: notify.NotificationReceived,
  { path, looking }: { path: string; looking: boolean },
): boolean {
  const entry = received.notification;
  if (received.silent || !entry || entry.read || !looking) return false;
  if (CELEBRATED_BY_ITS_AREA.has(entry.kind)) return false;
  if (isSaidHere(entry.kind)) return false;
  return path.replace(/\/+$/, "") !== INBOX_PATH;
}

/** The id of an entry's toast: one per entry, so an entry that grows updates its toast. */
export const announcementId = (entryId: string): string => `notify:${entryId}`;

/** How long an entry's toast stays. */
export const announcedForMs = (entry: { urgent: boolean }): number =>
  entry.urgent ? 20_000 : 6_000;

/**
 * The toasts that announce an inbox entry, by what the entry stands for (`collapse_key`): when that
 * is settled in the app (a request answered), its toast has nothing more to say and goes.
 * `dismiss` takes the toast with that id down.
 */
export function announcements(dismiss: (toastId: string) => void) {
  const byKey = new Map<string, string>();
  return {
    noteAnnounced(entry: { id: string; collapseKey: string }): void {
      if (entry.collapseKey) byKey.set(entry.collapseKey, announcementId(entry.id));
    },
    /** The entries were read or taken back, here or on another device. */
    dismissAnnounced(entryIds: readonly string[]): void {
      for (const id of entryIds) dismiss(announcementId(id));
    },
    /** A request of this person was answered (or crossed by one of the viewer's own). */
    requestAnswered(kind: "friend" | "follow", fromUserId: string | undefined): void {
      const key = `social.${kind}_request:${fromUserId}`;
      const id = byKey.get(key);
      if (!id) return;
      byKey.delete(key);
      dismiss(id);
    },
  };
}
