import type { VersionGate, VersionMismatch } from "@tokuly/api";
import { createStore } from "zustand/vanilla";
import { pageHeld, watchTyping } from "#/lib/page-held";

/**
 * A page left open across a deploy. It learns of it in three ways:
 *
 * - the server refuses its version of the API (`Api.versionGate`): no call of this page works again;
 * - it asks for a chunk the server no longer has. Each deploy ships only its own build
 *   (`infra/docker/web.Dockerfile`), so it answers 404 for good. Every chunk's name ends up in the
 *   entry's (each importer names the chunks it loads), so a deploy that changed any chunk changed
 *   the entry too: an entry the server no longer has means this page's build is gone;
 * - it is looked at again after a while, and asks for its entry then: a deploy that left the API alone
 *   refuses nothing, and a page that has all its chunks would never hear of it.
 *
 * In the first two only a reload helps. The page does it by itself, once per build, unless the person would
 * lose something (`pageHeld`); otherwise it says so and leaves the reload to them (`OfflineLine`,
 * `ReloadOffer`). In the third everything still works: the new build is offered (`ReloadOffer`), no more.
 */

/** The entry this tab reloaded away from once (sessionStorage): it never reloads for it again. */
const RELOADED_FOR = "tokuly.reloadedFor";

/**
 * What the page has to say of it: it is older than the server, or the server is older than it
 * (`mismatch`: nothing goes through), or there is a newer build than this page's (`newBuild`), which
 * stays so until it reloads. Components read it with `lib/version-notice.ts`: this file is in every
 * embed, which has no React.
 */
export const versionNotice = createStore<{
  mismatch: VersionMismatch | undefined;
  newBuild: boolean;
}>(() => ({ mismatch: undefined, newBuild: false }));

/** The page is on its way out. */
let leaving = false;

let checking: Promise<void> | undefined;

/**
 * After a chunk failed to load: moves on to the current build when this page's build is gone. When
 * the server is unreachable (offline) or still has the build, nothing happens: the load was
 * unlucky, and is tried again (`loadModule`).
 */
export function reloadIfRedeployed(): Promise<void> {
  checking ??= (async () => {
    const entry = entryUrl();
    if (entry && (await gone(entry))) await moveOn();
  })().finally(() => {
    checking = undefined;
  });
  return checking;
}

/** The app is often left open for days: it asks this often at most, when it is looked at again. */
const ASK_EVERY_MS = 60 * 60_000;

/** Asks the server whether it still has this page's build. Resolves to whether there is a newer one. */
export async function askForNewBuild(): Promise<boolean> {
  const entry = entryUrl();
  if (entry && (await gone(entry))) versionNotice.setState({ newBuild: true });
  return versionNotice.getState().newBuild;
}

/**
 * Follows, from the start of the page, whether its build is still the one to run: chunks that fail
 * to load, wherever they were imported (Vite says so with `vite:preloadError`), the server's
 * refusals (`versionGate`), and a look at the page after a while. Returns what stops it.
 */
export function watchForRedeploy(versionGate: VersionGate): () => void {
  const check = () => void reloadIfRedeployed();
  window.addEventListener("vite:preloadError", check);
  const refused = () => {
    if (versionGate.mismatch === "CLIENT_OUTDATED") void moveOn();
    else versionNotice.setState({ mismatch: versionGate.mismatch });
  };
  const stopGate = versionGate.subscribe(refused);
  if (versionGate.mismatch) refused();
  let asked = Date.now();
  const lookedAt = () => {
    if (document.visibilityState !== "visible" || Date.now() - asked <= ASK_EVERY_MS) return;
    asked = Date.now();
    void askForNewBuild();
  };
  document.addEventListener("visibilitychange", lookedAt);
  const stopTyping = watchTyping();
  return () => {
    document.removeEventListener("visibilitychange", lookedAt);
    window.removeEventListener("vite:preloadError", check);
    stopGate();
    stopTyping();
  };
}

/**
 * Whether the server hands out this build's code now, for a piece of it that did not arrive. A build
 * that is gone (404) has the page move on, as above.
 */
export async function serves(): Promise<boolean> {
  const answer = await head(entryUrl() ?? window.location.href);
  if (answer?.status === 404) void reloadIfRedeployed();
  return answer?.ok ?? false;
}

/** The call that was refused may have been what the person sent: by then its text is back in the field. */
const SETTLES_MS = 500;

/** Loads the new build, or says that there is one where the page may not do that by itself. */
async function moveOn(): Promise<void> {
  if (leaving) return;
  leaving = true;
  const stay = () => {
    leaving = false;
    versionNotice.setState({ mismatch: "CLIENT_OUTDATED" });
  };
  await new Promise((resolve) => setTimeout(resolve, SETTLES_MS));
  if (pageHeld() || !firstTimeHere()) return stay();
  reload();
}

/** Loads the new build because the person asks for it. */
export function loadNewBuild(): void {
  leaving = true;
  reload();
}

/** Whether this tab has not reloaded away from this build yet; it has from now on. */
function firstTimeHere(): boolean {
  const entry = entryUrl();
  if (!entry) return false;
  try {
    if (sessionStorage.getItem(RELOADED_FOR) === entry) return false;
    sessionStorage.setItem(RELOADED_FOR, entry);
    return true;
  } catch {
    // Without storage a reload could not tell it already happened: no reload at all.
    return false;
  }
}

/**
 * Set on the way out, for the page that comes next (sessionStorage): the service worker of the build
 * it is of takes over without a question.
 */
const ARRIVING = "tokuly.arriving";

/**
 * Reloads. The new service worker is left to the next page (`arrivedByReload`), since pages come from
 * the network first (`sw/sw.ts`): told to take over from here, it might do so while the reload is
 * being answered by the old one, and the page then hangs (Chromium).
 */
function reload(): void {
  try {
    sessionStorage.setItem(ARRIVING, "1");
  } catch {
    // Without storage the next page asks before it lets the worker in.
  }
  window.location.reload();
}

/** Whether this page was loaded to have the new build. Answers it once. */
export function arrivedByReload(): boolean {
  try {
    const arrived = sessionStorage.getItem(ARRIVING) !== null;
    sessionStorage.removeItem(ARRIVING);
    return arrived;
  } catch {
    return false;
  }
}

/** The entry chunk this page started from; none in development, where nothing is deployed. */
function entryUrl(): string | undefined {
  if (import.meta.env.DEV) return undefined;
  return document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src;
}

/**
 * Asks the server itself: a `HEAD` is never answered by the service worker
 * (the service worker, `sw/sw.ts`, handles GET only), and `no-store` skips the HTTP cache.
 */
const head = (url: string): Promise<Response | undefined> =>
  fetch(url, { method: "HEAD", cache: "no-store" }).catch(() => undefined);

const gone = async (url: string) => (await head(url))?.status === 404;
