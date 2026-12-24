import type { QueryClient } from "@tanstack/react-query";
import type { RememberedAccount } from "@tokuly/api";
import { fromKeptText, toKeptText } from "@tokuly/core/query";
import { type Keeping, keepQueries as keepIn } from "@tokuly/core/query/keep";
import { keptDb } from "#/lib/kept-db";

/**
 * What this browser keeps of the account signed in, so that opening Tokuly shows what was last
 * seen before the server answers, and at all without a connection: who it is (for
 * `Session.restore`) and its last lists (`@tokuly/core/query/keep`: which, how much, how long).
 *
 * One account at a time. Signing out, however the session ends, removes it, and so does a switch:
 * the browser cannot tell whether the session of an account set aside still lives, so its lists
 * load anew when it comes back. Secret talks keep their own storage and are not in it.
 *
 * Losing it (the browser clears storage by itself when a device is full) costs a spinner. Loaded
 * by `./session` beside the first page, never before it.
 */

/** Storage that does not answer by then (Safari's has hung) is as good as none. */
const READ_WAIT_MS = 1_000;

function inTime<T>(read: Promise<T>): Promise<T | undefined> {
  return Promise.race([
    read.catch(() => undefined),
    new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), READ_WAIT_MS)),
  ]);
}

/** Who was signed in here last, for a start the server does not answer. */
export async function rememberedAccount(): Promise<RememberedAccount | undefined> {
  const record = await inTime(keptDb().then((db) => db.get("kept", "active")));
  const me = record && (fromKeptText(record.text) as RememberedAccount["me"] | undefined);
  return record && me?.user?.id ? { me, sessionId: record.sessionId } : undefined;
}

/**
 * Remembers the account signed in. `entering`: this page just signed in or resumed; what another
 * account left goes. Later changes of `me` only replace what is there: a tab that has not heard of
 * a sign-out yet does not bring the account back.
 */
export async function rememberAccount(
  { me, sessionId }: RememberedAccount,
  entering: boolean,
): Promise<void> {
  try {
    const { store, done } = (await keptDb()).transaction("kept", "readwrite");
    const active = await store.get("active");
    if (entering || active?.sessionId === sessionId) {
      if (active?.sessionId !== sessionId) void store.delete("queries");
      void store.put({ sessionId, text: toKeptText(me) }, "active");
    }
    await done;
  } catch {
    // Not kept: the next start asks the server, as it always does.
  }
}

/** Removes what is kept, of `sessionId` only when given. Rejects when the storage refuses. */
export async function forgetAccount(sessionId?: string): Promise<void> {
  const { store, done } = (await keptDb()).transaction("kept", "readwrite");
  if (!sessionId || (await store.get("active"))?.sessionId === sessionId) void store.clear();
  await done;
}

/** Keeps the account's query cache here, from now until `stop`. */
export function keepQueries(
  queryClient: QueryClient,
  { sessionId, handle }: { sessionId: string; handle: string },
): Keeping {
  /** Changes the lists, unless the account is no longer the one kept. */
  const change = async (text: string | undefined) => {
    try {
      const { store, done } = (await keptDb()).transaction("kept", "readwrite");
      if ((await store.get("active"))?.sessionId === sessionId) {
        if (text === undefined) void store.delete("queries");
        else void store.put({ sessionId, text }, "queries");
      }
      await done;
    } catch {
      // No room, or no storage: what was kept before stays, or nothing is.
    }
  };
  const keeping = keepIn(
    queryClient,
    { handle },
    {
      read: async () => {
        const record = await inTime(keptDb().then((db) => db.get("kept", "queries")));
        return record?.sessionId === sessionId ? record.text : undefined;
      },
      write: (text) => void change(text),
      remove: () => void change(undefined),
    },
    () => document.visibilityState !== "hidden",
  );
  // The page may not come back once it is out of view.
  const leaving = () => document.visibilityState === "hidden" && keeping.flush();
  document.addEventListener("visibilitychange", leaving);
  window.addEventListener("pagehide", keeping.flush);
  return {
    ...keeping,
    stop() {
      keeping.stop();
      document.removeEventListener("visibilitychange", leaving);
      window.removeEventListener("pagehide", keeping.flush);
    },
  };
}
