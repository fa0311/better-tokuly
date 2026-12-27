import type { QueryClient } from "@tanstack/query-core";

/** The reads on their way that set a value whole, by what they read, and whether one more is asked for. */
const turns = new WeakMap<QueryClient, Map<string, { again: boolean }>>();

/**
 * A read that sets a value whole (a number, and how far it is from everybody's), asked for by a push that
 * says only that the value is out of date. One at a time for each `what`: two at once would have the
 * answer of the first applied over that of the second (`pushAfter` takes it for a push made meanwhile).
 * Those asked for while one is on its way are one more read after it, however many pushes there were.
 */
export async function readInTurn(
  queryClient: QueryClient,
  what: string,
  read: () => Promise<unknown>,
): Promise<void> {
  let ofClient = turns.get(queryClient);
  if (!ofClient) {
    ofClient = new Map();
    turns.set(queryClient, ofClient);
  }
  const before = ofClient.get(what);
  if (before) {
    before.again = true;
    return;
  }
  const turn = { again: true };
  ofClient.set(what, turn);
  try {
    while (turn.again) {
      turn.again = false;
      try {
        await read();
      } catch (error) {
        // The next one makes up for it.
        if (!turn.again) throw error;
      }
    }
  } finally {
    ofClient.delete(what);
  }
}
