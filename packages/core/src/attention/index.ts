/**
 * Whether the person is in the middle of something on this screen: writing a comment, or answering a
 * sheet, a menu or a question. What the app would do by itself (the next video starting) waits until
 * they are done, so nothing being written is ever taken away. Each app's shared composers and
 * overlays say so here; `UpNextCountdown` (`@tokuly/core/video`) listens.
 */

const holders = new Set<symbol>();
const listeners = new Set<() => void>();

/** The person is busy until the returned function is called (more than once does no harm). */
export function holdAttention(): () => void {
  const holder = Symbol("attention");
  holders.add(holder);
  if (holders.size === 1) changed();
  return () => {
    if (holders.delete(holder) && holders.size === 0) changed();
  };
}

export function attentionHeld(): boolean {
  return holders.size > 0;
}

/** Calls `listener` whenever the person starts or stops being busy; the function it returns stops that. */
export function watchAttention(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function changed(): void {
  for (const listener of [...listeners]) listener();
}
