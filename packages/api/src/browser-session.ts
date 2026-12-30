import { after } from "./after.js";

/**
 * What the pages of a browser and its service worker share: one refresh token, in a cookie none of them sees. The
 * server ends a session whose token comes back once two newer ones were handed out (`docs/domains/identity.md`,
 * "Refreshing"), and a browser does not say which of several requests arrives first, nor whose answer sets the cookie
 * last. So whatever gets this browser another token does it alone, and tells the others what it got.
 */
export interface BrowserSession {
  /**
   * Runs `work` while nobody else in this browser gets a token; a page's own works may overlap. Waits for its turn,
   * which a page that is gone gives up by itself.
   */
  alone<T>(work: () => Promise<T>): Promise<T>;
  /** Tells the others what the server answered: an `AuthResponse` as JSON. */
  tell(answer: SessionAnswer): void;
  /** Hears what others were answered; returns what ends it. */
  hear(listener: (answer: SessionAnswer) => void): () => void;
}

/** An `AuthResponse` in its JSON form, as the server answers a JSON request too. */
export interface SessionAnswer {
  accessToken?: string;
  sessionId?: string;
}

const NAME = "tokuly.session";

/**
 * The longest one turn takes. A request is given up after 30 s (`REFRESH_LIMIT_MS` of `session.ts`), so whoever holds
 * the turn longer runs no more: a system may put a page in the background to sleep in the middle of it. Then the next takes
 * it over.
 */
export const STUCK_MS = 35_000;

/** The one of this page or worker. A browser without Web Locks (an address without https) has no turns. */
export function browserSession(
  locks: LockManager | undefined = globalThis.navigator?.locks,
): BrowserSession {
  let open: BroadcastChannel | undefined;
  /** One for telling and hearing: a channel does not hear itself. */
  const channel = () => {
    if (typeof BroadcastChannel === "undefined") return undefined;
    open ??= new BroadcastChannel(NAME);
    return open;
  };

  /** What runs in this page's turn. */
  const running = new Set<Promise<void>>();
  let ours = false;

  const run = <T>(work: () => Promise<T>): Promise<T> => {
    const job = work();
    const over = job.then(
      () => {},
      () => {},
    );
    running.add(over);
    void over.then(() => running.delete(over));
    return job;
  };

  const holder = async (of: LockManager) =>
    (await of.query()).held?.find(({ name }) => name === NAME)?.clientId;

  /** Runs `turn` once it is this page's, taking it from whoever has had it for longer than a turn takes. */
  const inTurn = async (of: LockManager, turn: () => Promise<void>): Promise<void> => {
    let begun = false;
    const begin = () => {
      begun = true;
      return turn();
    };
    while (!begun) {
      const waiting = new AbortController();
      const cancel = after(STUCK_MS, () => waiting.abort());
      try {
        const before = await holder(of);
        await of.request(NAME, { signal: waiting.signal }, begin).catch((error) => {
          if (!waiting.signal.aborted) throw error;
        });
        // Others may have waited as long: only the first of them finds the same one still having it.
        if (!begun && before && before === (await holder(of)))
          await of.request(NAME, { steal: true }, begin);
      } catch {
        // Taken over by another while it ran, or refused by the browser (its storage is off).
        if (!begun) await begin();
      } finally {
        cancel();
      }
    }
  };

  return {
    alone(work) {
      if (!locks || ours) return run(work);
      return new Promise((resolve) => {
        void inTurn(locks, async () => {
          ours = true;
          resolve(run(work));
          while (running.size > 0) await Promise.all(running);
          ours = false;
        });
      });
    },
    tell: (answer) => channel()?.postMessage(answer),
    hear(listener) {
      const told = ({ data }: MessageEvent<SessionAnswer>) => listener(data);
      channel()?.addEventListener("message", told);
      return () => channel()?.removeEventListener("message", told);
    },
  };
}
