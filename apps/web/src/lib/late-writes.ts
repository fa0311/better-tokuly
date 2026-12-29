import type { Api } from "@tokuly/api";
import type { LateWrites } from "../../sw/late-writes";

/** Calls `listener` once the worker has sent what a page that went left to it; the function it returns stops that. */
export function onLateSent(listener: () => void): () => void {
  const hear = ({ data }: MessageEvent) => {
    if (data?.type === "tokuly:late-sent") listener();
  };
  navigator.serviceWorker?.addEventListener("message", hear);
  return () => navigator.serviceWorker?.removeEventListener("message", hear);
}

/**
 * As the page goes, leaves the small writes that still wait for the next access token to the service worker, which
 * renews it and sends them (`sw/late-writes.ts`). A browser finishes a request whose page is gone (`outliving` of
 * `@tokuly/api`), but runs no more script of that page: what was not sent yet only the worker can send. Without
 * one (the first visit until it runs, a private window of some browsers) such a write is lost as before.
 */
export function leaveWaitingWrites(api: Api): void {
  let left = false;
  window.addEventListener("pagehide", () => {
    const worker = navigator.serviceWorker?.controller;
    const { state } = api.session;
    if (!worker || state.status !== "signedIn") return;
    const writes = api.takeWaiting();
    if (writes.length === 0) return;
    left = true;
    worker.postMessage({
      type: "tokuly:send-late",
      sessionId: state.sessionId,
      writes,
    } satisfies LateWrites & { type: string });
  });
  // The browser kept the page and shows it again: it does not know what became of them, the server does.
  window.addEventListener("pageshow", ({ persisted }) => {
    if (persisted && left) window.location.reload();
  });
}
