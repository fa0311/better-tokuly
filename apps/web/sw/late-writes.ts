import type { BrowserSession, SessionAnswer, WaitingWrite } from "@tokuly/api";

/** What a page that went leaves to the worker (`src/lib/late-writes.ts`). */
export interface LateWrites {
  /** Whose they are: this browser may be signed in as another account by now. */
  sessionId: string;
  writes: WaitingWrite[];
}

/** A renewal a page asks the worker for, its own having been ended by the browser. */
export interface Renewal {
  url: string;
  /** As the page says it is: its version of the API, not this worker's. */
  headers: [name: string, value: string][];
  /** Whose token it is; none while the page does not know yet who is signed in. */
  sessionId?: string;
}

export const RENEWAL = "tokuly.identity.v1.AuthService/RefreshToken";

/** What the worker does in the place of a page: a browser ends the page's requests as it goes, and none of the worker's. */
export function inPlaceOfPages(fetch: typeof globalThis.fetch, browser: BrowserSession) {
  let asking: Promise<SessionAnswer | undefined> | undefined;

  const ask = async ({ url, headers, sessionId }: Renewal): Promise<SessionAnswer | undefined> => {
    let answer: SessionAnswer | undefined;
    const heard = browser.hear((told) => {
      if (!sessionId || told.sessionId === sessionId) answer = told;
    });
    try {
      await browser.alone(async () => {
        if (answer) return;
        const said = new Headers(headers);
        said.set("content-type", "application/json");
        const response = await fetch(url, { method: "POST", headers: said, body: "{}" });
        if (!response.ok) return;
        const cameAtMs = Date.now();
        answer = { ...((await response.json()) as Omit<SessionAnswer, "cameAtMs">), cameAtMs };
        if (answer.accessToken) browser.tell(answer);
      });
    } finally {
      heard();
    }
    return answer;
  };

  /**
   * The next token, with the browser's cookie, in turn with the pages (`BrowserSession`), or the one another page was
   * given meanwhile. Asked for once by all who need it here: a page that asked for it and then went has left its writes too.
   */
  const renew = (renewal: Renewal): Promise<SessionAnswer | undefined> => {
    asking ??= ask(renewal).finally(() => {
      asking = undefined;
    });
    return asking;
  };

  /**
   * Sends the writes that still waited for the next access token as their page went. Sent once, as the page would have.
   * Says whether they went out: a page opened since may have read what they changed before they did.
   */
  const sendLate = async ({ sessionId, writes }: LateWrites): Promise<boolean> => {
    const [first] = writes;
    if (!first) return false;
    const [, base] = /^(.*\/)[^/]+\/[^/]+$/.exec(first.url)!;
    const renewed = await renew({ url: `${base}${RENEWAL}`, headers: first.headers, sessionId });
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
  };

  return { renew, sendLate };
}
