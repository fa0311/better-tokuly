/** Something several places hold at once: `held` until the last of them let go. */
function holds() {
  const holders = new Set<symbol>();
  const listeners = new Set<() => void>();
  const changed = () => {
    for (const listener of [...listeners]) listener();
  };
  return {
    /** Held until the returned function is called (more than once does no harm). */
    hold(): () => void {
      const holder = Symbol("hold");
      holders.add(holder);
      if (holders.size === 1) changed();
      return () => {
        if (holders.delete(holder) && holders.size === 0) changed();
      };
    },
    held: () => holders.size > 0,
    watch(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

const attention = holds();
/**
 * The person is in the middle of something on this screen, until the returned function is called: writing a
 * comment, or answering a sheet, a menu or a question. What the app would do by itself (the next video
 * starting) waits until they are done, so nothing being written is ever taken away. Each app's shared
 * composers and overlays say so here; `UpNextCountdown` (`@tokuly/core/video`) listens.
 */
export const holdAttention = attention.hold;
export const attentionHeld = attention.held;
/** Calls `listener` whenever the person starts or stops being busy; the function it returns stops that. */
export const watchAttention = attention.watch;

const cover = holds();
/**
 * Something lies over the whole screen until the returned function is called (a photo viewer, the camera, a
 * call): nothing of the page under it is seen. Each app's shared full-screen layers say so here.
 */
export const coverScreen = cover.hold;
export const screenCovered = cover.held;
/** Calls `listener` whenever the screen is covered or uncovered; the function it returns stops that. */
export const watchCover = cover.watch;

/**
 * Whether the person is looking at a page, for what counts as read and for "has it open": the app is the
 * one being used, the page is the one in front, and nothing covers it whole. A sheet, a menu or a dialog
 * leaves it in view, and is mostly about it: the person is still there. What of the page they had in view
 * (a list scrolled up) is the page's to say. Each app asks through its `useLookedAt`.
 */
export const isLookedAt = (now: {
  /** The browser's tab is shown; the app is active. */
  appInUse: boolean;
  /** No other page lies over it; on the web's deck its column is in view. */
  inFront: boolean;
  /** `screenCovered()`. */
  covered: boolean;
}): boolean => now.appInUse && now.inFront && !now.covered;
