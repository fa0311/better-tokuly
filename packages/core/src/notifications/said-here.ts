const saidHere = new Map<string, number>();

/**
 * What is open says these kinds of notification itself, as they happen: nothing says them a second
 * time (no toast on the web, no banner of the system in the app) until the returned function is called.
 */
export function saysItself(kinds: readonly string[]): () => void {
  const count = (by: 1 | -1) => {
    for (const kind of kinds) saidHere.set(kind, (saidHere.get(kind) ?? 0) + by);
  };
  count(1);
  return () => count(-1);
}

/** Whether what is open says this kind itself. */
export const isSaidHere = (kind: string): boolean => (saidHere.get(kind) ?? 0) > 0;

const readHere: string[] = [];

/**
 * What is at `path` is read on screen as it arrives (a talk at its newest message): a push of it says
 * nothing new until the returned function is called. Several may be on screen, and two may show the same.
 */
export function readsHere(path: string): () => void {
  readHere.push(path);
  return () => void readHere.splice(readHere.indexOf(path), 1);
}

/** `path` may point at one of its messages (`?message=`). */
export const isReadHere = (path: string): boolean => readHere.includes(path.split("?")[0] ?? "");

/**
 * What an area says by itself wherever the person is, from an event of its own that the server sends
 * along with the entry: in a toast with its next step, or on a card. Its background part passes these
 * to `saysItself` for as long as it listens; one that stopped, or never loaded, leaves them to the inbox.
 */
export const SAID_BY = {
  moments: ["moments.prompt"],
  plans: ["plans.nudge"],
  quest: ["quest.badge", "quest.streak_expiring", "quest.streak_restored"],
  school: ["school.cheer", "school.room_invite"],
  /** The page of an upload, which shows how its video is doing. */
  upload: ["video.processing_done", "video.processing_failed"],
} as const;
