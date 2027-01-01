import type { AnyRouter } from "@tanstack/react-router";
import { type Overlay, overlaysOpen } from "./overlay-history";
import { askUnsent, holdsUnsent, keepUnsent } from "./unsent";

/**
 * A link that is followed shows its page: what lies over that page closes, as in the app
 * (`apps/mobile/src/lib/followed-link.ts`). A link is an `<a>` that is pressed, a notification, or a
 * path the server handed out (`followLink`), or what the button of a toast opens (`pressAsLink`); any other
 * `navigate` of the code is none.
 *
 * - What the link itself opens stays, and so does what waits for an answer (`dismissible: false`).
 * - Over what the person typed or made and did not send it asks (`lib/unsent.ts`). What belongs to no page is asked about
 *   over the link's page, and stays there if it is kept. What goes with its page is asked about
 *   before the page is left: kept, the link is not followed.
 * - Where the page itself holds unsaved work (`components/leave-guard.tsx`), its question stands for what lies over it
 *   and goes with it too: one press gets one question.
 */

/** What was open as a link was followed, with the address each had then. */
type Before = { overlay: Overlay; address: string | undefined }[];

interface Followed {
  /** Where it leads, as the router writes it. */
  href: string;
  before: Before;
  /** The router is on its way there. */
  leading: boolean;
  /** The page's own question was the one about what goes with it. */
  pageAsked: boolean;
}

/** The guards of the page: each says whether it asks before the page is left. */
const guards = new Set<() => boolean>();

/** Counts a guard of the page in until the returned function is called. */
export function guardsPage(asks: () => boolean): () => void {
  guards.add(asks);
  return () => void guards.delete(asks);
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

const unsentIn = (overlay: Overlay): boolean =>
  overlay.dismissible && holdsUnsent(overlay.element());

/** Closes what is still open of what was before, the one opened last first. */
function closeOver(before: Before, here = "", pageAsked = false): void {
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
  const unsent = over.filter((overlay) => !(pageAsked && overlay.ofPage) && unsentIn(overlay));
  for (const overlay of over) if (!unsent.includes(overlay)) overlay.close();
  if (unsent.length > 0)
    askUnsent(
      () => {
        for (const overlay of unsent) if (overlay.dismissible) overlay.close();
      },
      // Of several, one answer could not keep them all.
      unsent.length === 1 ? keepUnsent(unsent[0]!.element()) : undefined,
    );
}

/**
 * Goes to `href`; `false` when it asks first, for words that would go with this page: then it goes
 * once they are given up.
 */
function follow(href: string, go: () => void): boolean {
  const before = openNow();
  const leaves = new URL(href, window.location.origin).pathname !== window.location.pathname;
  const pageAsked = leaves && [...guards].some((asks) => asks());
  const set = () => {
    followed = { href, before, leading: false, pageAsked };
    go();
  };
  if (leaves && !pageAsked && before.some(({ overlay }) => overlay.ofPage && unsentIn(overlay))) {
    askUnsent(() => {
      // Given up: they are not asked about again where the page stays for another address.
      for (const { overlay } of before) if (overlay.ofPage && unsentIn(overlay)) overlay.close();
      set();
    });
    return false;
  }
  set();
  return true;
}

/** The button of a toast is being pressed: where its code navigates to is a link the person follows. */
let pressing = false;

/** Runs what the button of a toast does; a page it opens is opened as by a link. */
export function pressAsLink(press: () => void): void {
  pressing = true;
  try {
    press();
  } finally {
    pressing = false;
  }
}

/** Opens a path of this app that is not an `<a>`: a notification's, one the server handed out. */
export function followLink(
  router: AnyRouter,
  path: string,
  { replace }: { replace?: boolean } = {},
): void {
  pressing = false;
  const { href } = router.buildLocation({ href: path, _includeValidateSearch: true } as never);
  follow(href, () => void router.navigate({ href: path, replace }));
}

/** A link was opened where it stands (a column of the deck), without the router. */
export function followedInPlace(): void {
  closeOver(openNow());
}

/** The page of this app a press of the pointer or Enter opens here, if it is on such a link. */
export function pressedLink(event: MouseEvent): HTMLAnchorElement | undefined {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    return;
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>("a[href]");
  if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
  return link.origin === window.location.origin ? link : undefined;
}

/** Follows the links of the page. Called once, on the client, with the app's router. */
export function hearLinks(router: AnyRouter): void {
  const navigate = router.navigate;
  router.navigate = ((options: Parameters<typeof navigate>[0]) => {
    if (!pressing) return navigate(options);
    pressing = false;
    return new Promise<void>((resolve) => {
      follow(router.buildLocation(options as never).href, () => resolve(navigate(options)));
    });
  }) as typeof navigate;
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
  router.subscribe("onBeforeNavigate", ({ fromLocation, toLocation }) => {
    // Back to the page that is drawn, before the link's had come: it was not followed after all.
    if (followed?.leading && fromLocation?.state.__TSR_key === toLocation.state.__TSR_key)
      followed = undefined;
    // Another way was taken than the link's: it was no link of the router's, or it was stopped.
    if (followed && !followed.leading && !same(followed.href, toLocation.href))
      followed = undefined;
    if (followed) followed.leading = true;
  });
  router.subscribe("onResolved", ({ toLocation }) => {
    if (!followed?.leading) return;
    const { before, pageAsked } = followed;
    followed = undefined;
    // What went with the page has said so by then.
    setTimeout(() => closeOver(before, toLocation.href, pageAsked), 0);
  });
}
