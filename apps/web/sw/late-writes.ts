import type { WaitingWrite } from "@tokuly/api";

/** What a page that went leaves to the worker (`src/lib/late-writes.ts`). */
export interface LateWrites {
  /** Whose they are: this browser may be signed in as another account by now. */
  sessionId: string;
  writes: WaitingWrite[];
}

const RENEWAL = "tokuly.identity.v1.AuthService/RefreshToken";

/**
 * Sends the writes that still waited for the next access token as their page went: asks for one with the browser's
 * cookie, as the page did, and sends them with it. The page's own request may be under way: the server answers
 * both with the same token (`Session` of `@tokuly/api`). Sent once, as the page would have. Says whether they went out:
 * a page opened since may have read what they changed before they did.
 */
export async function sendLate(
  { sessionId, writes }: LateWrites,
  fetch: typeof globalThis.fetch,
): Promise<boolean> {
  const [first] = writes;
  if (!first) return false;
  // As the page says it is: its version of the API, not this worker's.
  const headers = new Headers(first.headers);
  headers.set("content-type", "application/json");
  const [, base] = /^(.*\/)[^/]+\/[^/]+$/.exec(first.url)!;
  const response = await fetch(`${base}${RENEWAL}`, { method: "POST", headers, body: "{}" });
  if (!response.ok) return false;
  const renewed = (await response.json()) as { accessToken?: string; sessionId?: string };
  if (!renewed.accessToken || renewed.sessionId !== sessionId) return false;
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
