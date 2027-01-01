import type { Api, SessionAnswer } from "@tokuly/api";
import { API_VERSION, API_VERSION_HEADER } from "@tokuly/api/version";
import { type LateWrites, RENEWAL, type Renewal } from "../../sw/late-writes";

/** The worker of this page that said it renews: one from before this app would leave the question without an answer. */
let renews: ServiceWorker | undefined;

/** What `worker` answers to `message`. */
const answerOf = <T>(worker: ServiceWorker, message: object): Promise<T> =>
  new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = ({ data }) => resolve(data as T);
    worker.postMessage(message, [port2]);
  });

/** Learns whether the page's worker can renew its session, and again with each new worker. */
function meetWorker(): void {
  const meet = () => {
    const worker = navigator.serviceWorker.controller;
    if (worker)
      void answerOf(worker, { type: "tokuly:can-renew" }).then(() => {
        renews = worker;
      });
  };
  navigator.serviceWorker?.addEventListener("controllerchange", meet);
  if (navigator.serviceWorker) meet();
}

/** The next token by the service worker (`BrowserSession.outside`), where the page has one that can. */
export async function renewedByWorker(
  base: string,
  sessionId: string | undefined,
): Promise<SessionAnswer | undefined> {
  const worker = navigator.serviceWorker?.controller;
  if (!worker || worker !== renews) return undefined;
  const { answer } = await answerOf<{ answer?: SessionAnswer }>(worker, {
    type: "tokuly:renew",
    url: `${base}/${RENEWAL}`,
    headers: [
      [API_VERSION_HEADER, API_VERSION],
      ["x-tokuly-client", "web"],
    ],
    sessionId,
  } satisfies Renewal & { type: string });
  return answer;
}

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
  meetWorker();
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
