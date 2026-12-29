import { isReadHere, isSaidHere } from "./said-here";

/** How long after the connection brought an entry its push may come. */
const FOLLOWS_MS = 60_000;
/** The same for a push that says no more than that something came: it cannot say which entry it is of. */
const UNNAMED_FOLLOWS_MS = 10_000;
/** How long a push that came first waits for the entry; the system shows it by itself after three seconds. */
const WAITS_MS = 1000;

const heard = new Map<string, number>();
const waiting = new Set<() => void>();

/** The connection brought this inbox entry while the app was looked at: the app says it itself. */
export function noteHeard(entryId: string): void {
  const now = Date.now();
  for (const [id, at] of heard) if (now - at > FOLLOWS_MS) heard.delete(id);
  heard.set(entryId, now);
  for (const look of [...waiting]) look();
}

const wasHeard = (entryId: string) => {
  const now = Date.now();
  const at = entryId ? heard.get(entryId) : Math.max(...heard.values());
  return at !== undefined && now - at <= (entryId ? FOLLOWS_MS : UNNAMED_FOLLOWS_MS);
};

/** Whether the app said the entry a push is of, now or in a moment. `""`: the push does not name it. */
function saidByApp(entryId: string): Promise<boolean> {
  if (wasHeard(entryId)) return Promise.resolve(true);
  return new Promise((resolve) => {
    const end = (said: boolean) => {
      waiting.delete(look);
      clearTimeout(timer);
      resolve(said);
    };
    const look = () => wasHeard(entryId) && end(true);
    const timer = setTimeout(() => end(false), WAITS_MS);
    waiting.add(look);
  });
}

/** The kind of a push whose account hides what its pushes say: it names no entry. */
const HIDDEN = "notification";

/**
 * Whether the app that is being looked at says itself what a push is about, so that the system need not:
 * what it is about is being read (`readsHere`), what is open says the kind (`saysItself`), or the
 * connection brings the inbox entry and the app says it in a toast (`announce.ts`). Without the
 * connection the last two say nothing, nor is there a toast of what has no entry (a message, a call,
 * a test).
 */
export async function saysPush(
  { kind, path, notificationId }: { kind: string; path: string; notificationId: string },
  { connected }: { connected: boolean },
): Promise<boolean> {
  if (isReadHere(path)) return true;
  if (!connected) return false;
  if (isSaidHere(kind)) return true;
  return (notificationId !== "" || kind === HIDDEN) && saidByApp(notificationId);
}
