import { toast } from "sonner";

/**
 * The toasts that announce an inbox entry, by what the entry stands for (`collapse_key`): when that
 * is settled on the page (a request answered), its toast has nothing more to say and goes.
 */
const announced = new Map<string, string>();

/** The id of an entry's toast: one per entry, so an entry that grows updates its toast. */
export const announcementId = (entryId: string): string => `notify:${entryId}`;

export function noteAnnounced(entry: { id: string; collapseKey: string }): void {
  if (entry.collapseKey) announced.set(entry.collapseKey, announcementId(entry.id));
}

/** The entries were read or taken back, here or on another device. */
export function dismissAnnounced(entryIds: readonly string[]): void {
  for (const id of entryIds) toast.dismiss(announcementId(id));
}

/** A request of this person was answered (or crossed by one of the viewer's own). */
export function requestAnswered(kind: "friend" | "follow", fromUserId: string | undefined): void {
  const key = `social.${kind}_request:${fromUserId}`;
  const id = announced.get(key);
  if (!id) return;
  announced.delete(key);
  toast.dismiss(id);
}

const saidHere = new Map<string, number>();

/**
 * An open page says these kinds of notification itself, as they happen: no toast says them a second
 * time until the returned function is called.
 */
export function saysItself(kinds: readonly string[]): () => void {
  const count = (by: 1 | -1) => {
    for (const kind of kinds) saidHere.set(kind, (saidHere.get(kind) ?? 0) + by);
  };
  count(1);
  return () => count(-1);
}

/** Whether the open page says this kind itself. */
export const isSaidHere = (kind: string): boolean => (saidHere.get(kind) ?? 0) > 0;
