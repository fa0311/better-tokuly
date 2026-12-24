import type { QueryClient } from "@tanstack/query-core";
import { forgetQueries } from "../query";
import { liveKeys } from "./keys";

/**
 * A friendship ended, or someone was blocked. A stream names its channel, not the person behind it,
 * so the lists and the streams loaded are read again, and so is whom the
 * viewer blocked (an open chat leaves out their lines). A viewer list starts over: a long one is
 * read again page by page, and they would stay on it until their page's turn (`viewersTurn`).
 */
export async function forgetUserLive(queryClient: QueryClient, _userId: string): Promise<void> {
  await Promise.all([
    queryClient.resetQueries({ queryKey: liveKeys.watching }),
    forgetQueries(queryClient, [liveKeys.lists, liveKeys.streams, liveKeys.blocked]),
  ]);
}
