import { after } from "./after.js";
import type { BrowserSession, SessionAnswer } from "./session.js";

const NAME = "tokuly.session";

/**
 * The longest one turn takes. A request is given up after 30 s (`REFRESH_LIMIT_MS` of `session.ts`), so whoever holds
 * the turn longer runs no more: a system may put a page in the background to sleep in the middle of it. Then the next takes
 * it over.
 */
export const STUCK_MS = 35_000;

/**
 * A lock passes on faster than a message arrives. So who tells something also holds a lock named after it for a while:
 * whoever gets the turn sees by it that there is something to wait for.
 */
const TOLD = `${NAME}.told.`;
/** How long it is held: those who wait get their turn at once when they need not ask. */
const TOLD_MS = 5_000;
/** A message that was sent does arrive; no turn hangs on it all the same. */
const HEARD_WITHIN_MS = 1_000;

interface Told {
  id: string;
  answer: SessionAnswer;
}

/** The `BrowserSession` of this page or worker. A browser without Web Locks (an address without https) has no turns. */
export function browserSession(
  locks: LockManager | undefined = globalThis.navigator?.locks,
): BrowserSession {
  /** One for telling and hearing: a channel does not hear itself. */
  const channel = typeof BroadcastChannel === "undefined" ? undefined : new BroadcastChannel(NAME);
  const listeners = new Set<(answer: SessionAnswer) => unknown>();
  /** What was told lately, by its id: done once the listeners are. */
  const heard = new Map<string, Promise<unknown>>();
  const know = (id: string, done: Promise<unknown>) => {
    heard.set(id, done);
    after(STUCK_MS + TOLD_MS, () => heard.delete(id));
  };
  let arrived = () => {};
  channel?.addEventListener("message", ({ data: { id, answer } }: MessageEvent<Told>) => {
    know(id, Promise.allSettled([...listeners].map(async (listener) => listener(answer))));
    arrived();
  });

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

  /** Whose turn it is, and what was told lately. */
  const look = async (of: LockManager) => {
    const { held = [] } = await of.query();
    return {
      holder: held.find(({ name }) => name === NAME)?.clientId,
      told: held.flatMap(({ name = "" }) => (name.startsWith(TOLD) ? [name] : [])),
    };
  };

  /** Waits until everything was heard that was told since `before`. */
  const caughtUp = async (of: LockManager, before: readonly string[]) => {
    const news = (await look(of)).told.filter((name) => !before.includes(name));
    await new Promise<void>((resolve) => {
      const cancel = after(HEARD_WITHIN_MS, resolve);
      arrived = () => {
        if (!news.every((name) => heard.has(name.slice(TOLD.length)))) return;
        cancel();
        resolve();
      };
      arrived();
    });
    arrived = () => {};
    await Promise.all(news.map((name) => heard.get(name.slice(TOLD.length))));
  };

  /** Runs `turn` once it is this page's, taking it from whoever has had it for longer than a turn takes. */
  const inTurn = async (of: LockManager, turn: () => Promise<void>): Promise<void> => {
    let begun = false;
    let before: Awaited<ReturnType<typeof look>> | undefined;
    const begin = async () => {
      begun = true;
      if (before) await caughtUp(of, before.told).catch(() => {});
      return turn();
    };
    while (!begun) {
      const waiting = new AbortController();
      const cancel = after(STUCK_MS, () => waiting.abort());
      try {
        const now = await look(of);
        before ??= now;
        await of.request(NAME, { signal: waiting.signal }, begin).catch((error) => {
          if (!waiting.signal.aborted) throw error;
        });
        // Others may have waited as long: only the first of them finds the same one still having it.
        if (!begun && now.holder && now.holder === (await look(of)).holder)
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
    tell(answer) {
      const id = `${Math.random()}`;
      channel?.postMessage({ id, answer } satisfies Told);
      if (!locks || !channel) return;
      know(id, Promise.resolve());
      // Part of the turn: it passes on once the others can see that something was told.
      void run(
        () =>
          new Promise<void>((resolve) => {
            const hold = () =>
              new Promise<void>((over) => {
                resolve();
                after(TOLD_MS, over);
              });
            locks.request(TOLD + id, hold).catch(() => resolve());
          }),
      );
    },
    hear(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
