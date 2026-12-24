/** How long to leave a file alone before asking after it again; longer every time. */
const FIRST_WAIT_MS = 5_000;
const LONGEST_WAIT_MS = 60_000;
/** Checked, and still it does not load: it is not tried for ever. */
const MOST_FAILURES = 2;

/** How it stands with a picture or a video of another server, which this one looks at before it shows it. */
export type RemoteFileState = "shown" | "checking" | "gone";

/**
 * Asks this server how it stands with a file of another server, at the address the API gave for it.
 * It answers at once and fetches nothing for it. Withheld and removed ones are `gone`, like those that
 * are not there: nobody here is their owner.
 */
export async function remoteFileState(url: string, signal?: AbortSignal): Promise<RemoteFileState> {
  try {
    const { ok, status } = await fetch(url, { method: "HEAD", signal });
    if (ok) return "shown";
    return status === 503 ? "checking" : "gone";
  } catch {
    return "gone";
  }
}

/** The query for a file that did not load `failures` times: again and again while it is being checked. */
export function remoteFileQuery(url: string, failures: number) {
  return {
    queryKey: ["media", "remote-file", url, failures],
    queryFn: ({ signal }: { signal: AbortSignal }) => remoteFileState(url, signal),
    enabled: failures > 0,
    refetchInterval: ({ state }: { state: { data?: RemoteFileState; dataUpdateCount: number } }) =>
      state.data === "checking" &&
      Math.min(FIRST_WAIT_MS * 2 ** (state.dataUpdateCount - 1), LONGEST_WAIT_MS),
  };
}

/**
 * What to draw for it, given what that query says. It loads again once the check is over: `attempt`
 * is a new number then, for the element's `key`.
 */
export function remoteFileShown(failures: number, now: RemoteFileState | undefined) {
  if (failures === 0 || now === undefined)
    return { state: "shown" as const, attempt: Math.max(failures - 1, 0) };
  const state = now === "shown" && failures > MOST_FAILURES ? "gone" : now;
  return { state, attempt: failures };
}
