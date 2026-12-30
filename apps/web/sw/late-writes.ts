import type { WaitingWrite } from "@tokuly/api";
import type { BrowserSession, SessionAnswer } from "@tokuly/api/browser-session";

/** What a page that went leaves to the worker (`src/lib/late-writes.ts`). */
export interface LateWrites {
  /** Whose they are: this browser may be signed in as another account by now. */
  sessionId: string;
  writes: WaitingWrite[];
}

const RENEWAL = "tokuly.identity.v1.AuthService/RefreshToken";

/**
 * Sends the writes that still waited for the next access token as their page went: with the one another page of
 * the browser was given meanwhile, or asks for one with the browser's cookie, as the page did, in turn with the pages
 * (`BrowserSession`). The page's own request ended with it. Sent once, as the page would have. Says whether they went
 * out: a page opened since may have read what they changed before they did.
 */
export async function sendLate(
  { sessionId, writes }: LateWrites,
  fetch: typeof globalThis.fetch,
  browser: BrowserSession,
): Promise<boolean> {
  const [first] = writes;
  if (!first) return false;
  let renewed: SessionAnswer | undefined;
  const heard = browser.hear((answer) => {
    if (answer.sessionId === sessionId) renewed = answer;
  });
  try {
    await browser.alone(async () => {
      if (renewed) return;
      // As the page says it is: its version of the API, not this worker's.
      const headers = new Headers(first.headers);
      headers.set("content-type", "application/json");
      const [, base] = /^(.*\/)[^/]+\/[^/]+$/.exec(first.url)!;
      const response = await fetch(`${base}${RENEWAL}`, { method: "POST", headers, body: "{}" });
      if (!response.ok) return;
      renewed = (await response.json()) as SessionAnswer;
      if (renewed.accessToken) browser.tell(renewed);
    });
  } finally {
    heard();
  }
  if (!renewed?.accessToken || renewed.sessionId !== sessionId) return false;
  const authorization = `Bearer ${renewed.accessToken}`;
  await Promise.allSettled(
    writes.map((write) =>
      fetch(write.url, {
        method: "POST",
        headers: [...write.headers, ["authorization", authorization]],
        body: write.body,
      }),
    ),
  );
  return true;
}
