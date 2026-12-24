import type { PermissionKind } from "#/lib/permissions";
import type { PermissionWords } from "./permission";

/**
 * The questions `askPermission` has waiting, oldest first. Its own module, so that the root
 * layout's host (`permission-host.tsx`) carries nothing more than this into every page.
 */

export interface PendingPermission extends PermissionWords {
  id: number;
  kind: PermissionKind;
  /** `explain`: before the browser's prompt; `refused`: how to allow it again. */
  view: "explain" | "refused" | "unsupported";
  resolve(granted: boolean): void;
}

let pending: PendingPermission[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const changed = () => {
  for (const listener of listeners) listener();
};

export const subscribePending = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const pendingPermissions = () => pending;

/** The hosts of the full-screen layers that are open, the topmost last (`PermissionHost`'s `over`). */
let layers: string[] = [];

export const topLayerHost = (): string | undefined => layers.at(-1);

/** Has the questions drawn by `host` from now on; the function it returns gives them back. */
export function hostOverLayer(host: string): () => void {
  layers = [...layers, host];
  changed();
  return () => {
    layers = layers.filter((item) => item !== host);
    changed();
  };
}

export function enqueuePermission(question: Omit<PendingPermission, "id">): void {
  pending = [...pending, { ...question, id: nextId++ }];
  changed();
}

export function settlePermission(id: number, granted: boolean): void {
  const entry = pending.find((item) => item.id === id);
  if (!entry) return;
  pending = pending.filter((item) => item !== entry);
  changed();
  entry.resolve(granted);
}
