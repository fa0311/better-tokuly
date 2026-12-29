import type { Workbox } from "workbox-window";
import { create } from "zustand";
import { arrivedByReload } from "#/lib/deploy";
import { loadModule } from "#/lib/load-module";
import { forgetKept } from "#/stores/session";

/**
 * The page's side of the service worker (`sw/sw.ts`), through `workbox-window`:
 * registering it and noticing that a newer version is waiting. The worker never replaces a
 * running version by itself, so nobody's page changes underneath them: a page that was reloaded to
 * have the new build (`lib/deploy.ts`) lets in the version that belongs to it.
 */

const SERVICE_WORKER_URL = "/sw.js";
/** The app is often left open for days: look for a new version this often when it is looked at again. */
const UPDATE_CHECK_EVERY_MS = 60 * 60_000;
/** Names of the worker's caches start with this (see sw/sw.ts). */
export const CACHE_PREFIX = "tokuly-";

export type WorkerStatus =
  /** No service workers in this browser. */
  | "unsupported"
  /** Being registered, or installing for the first time. */
  | "starting"
  /** Installed and running. */
  | "active"
  /** Could not be registered (blocked, offline on the first visit…). */
  | "failed";

interface WorkerState {
  status: WorkerStatus;
  /** A newer version is installed and waits for the go-ahead. */
  updateReady: boolean;
  /** Another tab accepted an update: the new worker runs, but this page is still the old app. */
  replaced: boolean;
}

export const useWorker = create<WorkerState>(() => ({
  status: "starting",
  updateReady: false,
  replaced: false,
}));

/** Whether this page runs an older app than the one it could be running: a reload is due. */
export function pageIsBehind(state: WorkerState): boolean {
  return state.updateReady || state.replaced;
}

let workbox: Workbox | null = null;
/** `workbox-window`, loaded after the page is up: registering never holds up the first render. */
let windowLibrary: typeof import("workbox-window") | null = null;
let registration: ServiceWorkerRegistration | null = null;
let started = false;
let lastUpdateCheck = 0;

function refresh(): void {
  if (!registration) return;
  const active = Boolean(registration.active);
  // A worker that waits while another one runs is an update; the very first one never waits.
  let waiting = Boolean(registration.waiting && active);
  if (waiting && arriving()) {
    // The page's own: it goes in without a question.
    const own = registration.waiting;
    setTimeout(() => own?.postMessage({ type: "SKIP_WAITING" }), LET_IN_AFTER_MS);
    waiting = false;
  }
  useWorker.setState((state) => ({
    status: active ? "active" : "starting",
    updateReady: waiting,
    // An update that stopped waiting was let in, here or in another tab, and this page is
    // still the old app. Saying so at once (not only when the takeover is announced a moment
    // later) keeps the page "behind" without a gap, so its offer to reload never flickers away.
    replaced: state.replaced || (state.updateReady && !waiting),
  }));
}

/** How long after its load a worker that comes is taken for the one of the page's own build. */
const ARRIVAL_MS = 60_000;
/** This page was loaded to have the new build, and its worker has not taken over yet. */
let arrived = false;
/**
 * The page has loaded by then. Asked while the worker before still fetches for it, Chromium stops
 * that one, has to start it again for the next request, and does not try again before it is idle.
 */
const LET_IN_AFTER_MS = 3_000;
const arriving = () => arrived && performance.now() < ARRIVAL_MS;

function follow(worker: ServiceWorker | null): void {
  worker?.addEventListener("statechange", refresh);
}

/** Registers the worker (once) and keeps `useWorker` current from then on. */
export function startServiceWorker(): void {
  if (started || typeof navigator === "undefined") return;
  started = true;
  // The worker is built with the app (`vite build`): the development server has none.
  if (!("serviceWorker" in navigator) || import.meta.env.DEV) {
    useWorker.setState({ status: "unsupported" });
    return;
  }

  arrived = arrivedByReload();
  // A page that already had a worker and gets another one was updated from elsewhere.
  let controlled = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    // The worker of this page's own build.
    const own = arriving();
    arrived = false;
    // The first worker taking this page changes nothing for it. An update accepted in
    // another tab does: this page still runs the old app, so it offers a reload too.
    if (controlled && !own) useWorker.setState({ replaced: true });
    controlled = true;
    refresh();
  });
  document.addEventListener("visibilitychange", () => {
    if (
      document.visibilityState === "visible" &&
      Date.now() - lastUpdateCheck > UPDATE_CHECK_EVERY_MS
    )
      void checkForUpdate();
  });

  loadModule(
    () => import("workbox-window"),
    (library) => {
      windowLibrary = library;
      register(new library.Workbox(SERVICE_WORKER_URL));
    },
  );
}

function register(created: Workbox): void {
  workbox = created;
  // A version waiting behind the running one, from this page's check or another tab's.
  workbox.addEventListener("waiting", refresh);
  workbox
    .register()
    .then((registered) => {
      if (!registered) throw new Error("the service worker was not registered");
      registration = registered;
      lastUpdateCheck = Date.now();
      registered.addEventListener("updatefound", () => {
        follow(registered.installing);
        refresh();
      });
      follow(registered.installing);
      follow(registered.waiting);
      refresh();
    })
    .catch(() => useWorker.setState({ status: "failed" }));
}

/** Asks the server whether there is a newer worker. Resolves to whether one is ready to take over. */
export async function checkForUpdate(): Promise<boolean> {
  if (!registration || !workbox) return false;
  lastUpdateCheck = Date.now();
  try {
    await workbox.update();
  } catch {
    // Offline, or the server is away: whatever is installed stays.
    return useWorker.getState().updateReady;
  }
  // `update()` resolves when the new script was fetched; installing it takes a moment more.
  const installing = registration.installing;
  if (installing) {
    await new Promise<void>((resolve) => {
      const settled = () => {
        if (installing.state === "installing") return;
        installing.removeEventListener("statechange", settled);
        resolve();
      };
      installing.addEventListener("statechange", settled);
      settled();
    });
  }
  refresh();
  return useWorker.getState().updateReady;
}

/** Posts `message` to the worker and resolves to its `{ ok }` answer (false when it does not answer). */
async function ask(worker: ServiceWorker, message: { type: string }, timeoutMs = 10_000) {
  const timeout = new Promise<undefined>((resolve) => window.setTimeout(resolve, timeoutMs));
  if (!windowLibrary) return false;
  const answer = (await Promise.race([windowLibrary.messageSW(worker, message), timeout])) as
    | { ok?: boolean }
    | undefined;
  return answer?.ok === true;
}

/** The page itself comes first. */
const KEEP_APP_AFTER_MS = 5_000;

/**
 * Has the worker keep the app as this page runs it, so that it opens without a connection
 * (`sw/app-shell.ts`), once the page has settled; again in another language, and with what the page
 * loads later on, some seconds after each. Not on a connection that saves data. Returns what calls it off.
 */
export function keepAppForOffline(language: string): () => void {
  const { connection } = navigator as { connection?: { saveData?: boolean } };
  if (connection?.saveData) return () => {};
  const kept = new Set<string>();
  let timer: number | undefined;
  let over = false;
  // The browser's record of them, which has room for all since the document's first script (`head.ts`).
  const loaded = () => [...new Set(builtFiles(performance.getEntriesByType("resource")))];
  const message = () => {
    const entry = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src;
    const assets = loaded();
    if (!entry || assets.every((path) => kept.has(path))) return;
    return { type: "tokuly:keep-app", entry: new URL(entry).pathname, language, assets };
  };
  const keep = async () => {
    // On a first visit the worker may still be starting.
    const worker = (await navigator.serviceWorker?.ready)?.active;
    timer = undefined;
    const app = over ? undefined : message();
    if (worker && app && (await ask(worker, app))) for (const path of app.assets) kept.add(path);
  };
  timer = window.setTimeout(keep, KEEP_APP_AFTER_MS);
  // A file loaded later (another tab, a sheet) never passes the worker where the browser answers for it.
  const later = new PerformanceObserver(() => {
    if (timer === undefined && message()) timer = window.setTimeout(keep, KEEP_APP_AFTER_MS);
  });
  later.observe({ type: "resource" });
  // A page left sooner than that says it as it goes; not to a worker that is to make way for a new version,
  // which waits until this one has nothing to do.
  const leave = () => {
    const app = registration?.waiting ? undefined : message();
    if (app) registration?.active?.postMessage(app);
  };
  window.addEventListener("pagehide", leave);
  return () => {
    over = true;
    clearTimeout(timer);
    later.disconnect();
    window.removeEventListener("pagehide", leave);
  };
}
const builtFiles = (loaded: PerformanceEntryList): string[] =>
  loaded
    .map(({ name }) => new URL(name))
    .filter(({ origin, pathname }) => origin === location.origin && BUILT_FILE.test(pathname))
    .map(({ pathname }) => pathname);
const BUILT_FILE = /^\/assets\/.+-[\w-]{8,}\.[a-z0-9]+$/i;

/**
 * Forgets everything kept for offline use: the account's last lists, which are kept again from the
 * next start, and what the worker stored. The worker does that itself (its offline page stays);
 * without one, its caches are removed from here.
 */
export async function clearOfflineData(): Promise<void> {
  await forgetKept();
  const worker = registration?.active;
  if (worker && (await ask(worker, { type: "tokuly:clear-offline-data" }))) return;
  if (typeof caches === "undefined") return;
  const names = await caches.keys();
  await Promise.all(
    names.filter((name) => name.startsWith(CACHE_PREFIX)).map((name) => caches.delete(name)),
  );
}
