import { useSyncExternalStore } from "react";

/**
 * The page is shown inside the Tokuly app (its web screen,
 * `apps/mobile/src/features/web/web-screen.tsx`), which has a header, a way
 * back and tabs of its own: the web draws none of its chrome there and tells
 * the app what the app's header needs.
 *
 * The marker is the bridge the app's web view puts on the page before any
 * script runs (`window.ReactNativeWebView`, there for every page that web
 * view loads, a reload included). Nothing secret depends on it: someone who
 * fakes it in a browser only loses the header and the tab bar.
 */
interface AppBridge {
  postMessage(message: string): void;
}

function bridge(): AppBridge | undefined {
  if (typeof window === "undefined") return undefined;
  const found = (window as { ReactNativeWebView?: AppBridge }).ReactNativeWebView;
  return typeof found?.postMessage === "function" ? found : undefined;
}

/** Whether the page runs inside the app's web screen. `false` on the server. */
export function isEmbedded(): boolean {
  return bridge() !== undefined;
}

const subscribe = () => () => {};

/** `isEmbedded()` for a component: `false` on the server and while hydrating, so both renders agree. */
export function useEmbedded(): boolean {
  return useSyncExternalStore(subscribe, isEmbedded, () => false);
}

/**
 * What the page tells the app (`WebMessage` of the app's `features/web/messages.ts`):
 * - `ready`: the session is settled and the page draws: the app's loading state goes;
 * - `title`: the name of the page on show, for the app's header;
 * - `back`: whether a back press has something to do in the page (an overlay to close, a page
 *   before this one) before it leaves the app's screen. The web view's own answer is late for
 *   pages the router changes without a load.
 */
export type EmbeddedMessage =
  | { type: "ready" }
  | { type: "title"; title: string }
  | { type: "back"; inPage: boolean };

/** Tells the app; nothing happens in a browser. */
export function tellApp(message: EmbeddedMessage): void {
  bridge()?.postMessage(JSON.stringify(message));
}
