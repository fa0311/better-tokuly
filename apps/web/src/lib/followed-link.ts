import type { AnyRouter } from "@tanstack/react-router";
import { create } from "zustand";
import { type Overlay, overlaysOpen } from "./overlay-history";
import { holdsWords } from "./page-held";

/**
 * A link that is followed shows its page: what lies over that page closes, as in the app
 * (`apps/mobile/src/lib/followed-link.ts`). A link is an `<a>` that is pressed, a notification, or a
 * path the server handed out (`followLink`); a `navigate` of the code is none.
 *
 * - What the link itself opens stays, and so does what waits for an answer (`dismissible: false`).
 * - Over words the person typed and did not send it asks. What belongs to no page is asked about
 *   over the link's page, and stays there if it is kept. What goes with its page is asked about
 *   before the page is left: kept, the link is not followed.
 */

interface Question {
  discard(): void;
}

/** The question on the screen (`components/unsent-host.tsx`). */
export const useUnsent = create<{ question?: Question }>(() => ({}));

const ask = (discard: () => void) => useUnsent.setState({ question: { discard } });

/** What was open as a link was followed, with the address each had then. */
type Before = { overlay: Overlay; address: string | undefined }[];

interface Followed {
  /** Where it leads, as the router writes it. */
  href: string;
  before: Before;
  /** The router is on its way there. */
  leading: boolean;
}

let followed: Followed | undefined;

/** Whether two addresses are one: what wrote them may have escaped a comma or not. */
function same(one: string, other: string): boolean {
  const plain = (href: string) => {
    try {
      return decodeURIComponent(href);
    } catch {
      return href;
    }
  };
  return plain(one) === plain(other);
}

const openNow = (): Before =>
  overlaysOpen()
    .filter((overlay) => !overlay.state)
    .map((overlay) => ({ overlay, address: overlay.address }));

function wordsIn(overlay: Overlay): boolean {
  const element = overlay.element();
  return overlay.dismissible && element !== null && holdsWords(element);
}

/** Closes what is still open of what was before, the one opened last first. */
function closeOver(before: Before, here = ""): void {
  const open = new Set(overlaysOpen());
  const over = before
    .filter(
      ({ overlay, address }) =>
        open.has(overlay) &&
        overlay.dismissible &&
        !overlay.named &&
        // The place a link to the map shows takes the sheet of the one that was open.
        (overlay.address === undefined ||
          (overlay.address === address && !same(overlay.address, here))),
    )
    .map(({ overlay }) => overlay)
    .reverse();
  const worded = over.filter((overlay) => !overlay.asksItself && wordsIn(overlay));
  for (const overlay of over) if (!worded.includes(overlay)) overlay.close();
  if (worded.length > 0)
    ask(() => {
      for (const overlay of worded) if (overlay.dismissible) overlay.close();
    });
}

/**
 * Goes to `href`; `false` when it asks first, for words that would go with this page: then it goes
 * once they are given up.
 */
function follow(href: string, go: () => void): boolean {
  const before = openNow();
  const leaves = new URL(href, window.location.origin).pathname !== window.location.pathname;
  const set = () => {
    followed = { href, before, leading: false };
    go();
  };
  if (leaves && before.some(({ overlay }) => overlay.ofPage && wordsIn(overlay))) {
    ask(() => {
      // Given up: they are not asked about again where the page stays for another address.
      for (const { overlay } of before) if (overlay.ofPage && wordsIn(overlay)) overlay.close();
      set();
    });
    return false;
  }
  set();
  return true;
}

/** Opens a path of this app that is not an `<a>`: a notification's, one the server handed out. */
export function followLink(
  router: AnyRouter,
  path: string,
  { replace }: { replace?: boolean } = {},
): void {
  const { href } = router.buildLocation({ href: path, _includeValidateSearch: true } as never);
  follow(href, () => void router.navigate({ href: path, replace }));
}

/** A link was opened where it stands (a column of the deck), without the router. */
export function followedInPlace(): void {
  closeOver(openNow());
}

/** The page of this app a press of the pointer or Enter opens here, if it is on such a link. */
function pressedLink(event: MouseEvent): HTMLAnchorElement | undefined {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    return;
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>("a[href]");
  if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
  return link.origin === window.location.origin ? link : undefined;
}

/** Follows the links of the page. Called once, on the client, with the app's router. */
export function hearLinks(router: AnyRouter): void {
  let again = false;
  window.addEventListener(
    "click",
    (event) => {
      const link = pressedLink(event);
      if (!link || again || overlaysOpen().length === 0) return;
      let now = true;
      const goes = follow(link.pathname + link.search + link.hash, () => {
        // Unasked, the press goes on to the link's own handler.
        if (now) return;
        again = true;
        link.click();
        again = false;
      });
      now = false;
      if (!goes) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    { capture: true },
  );
  router.subscribe("onBeforeNavigate", ({ toLocation }) => {
    // Another way was taken than the link's: it was no link of the router's, or it was stopped.
    if (followed && !followed.leading && !same(followed.href, toLocation.href))
      followed = undefined;
    if (followed) followed.leading = true;
  });
  router.subscribe("onResolved", ({ toLocation }) => {
    if (!followed?.leading) return;
    const { before } = followed;
    followed = undefined;
    // What went with the page has said so by then.
    setTimeout(() => closeOver(before, toLocation.href), 0);
  });
}
