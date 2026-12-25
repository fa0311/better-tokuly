/** How long to leave a file alone before asking after it again; longer every time. */
const FIRST_WAIT_MS = 5_000;
const LONGEST_WAIT_MS = 60_000;
/** Checked, and still it does not load: it is not tried for ever. */
const MOST_FAILURES = 2;

/** How it stands with a picture or a video of another server, which this one looks at before it shows it. */
export type RemoteFileState = "shown" | "checking" | "unreachable" | "gone";

/**
 * Asks this server how it stands with a file of another server, at the address the API gave for it.
 * It answers at once and fetches nothing for it. Withheld and removed ones are `gone`, like those that
 * are not there: nobody here is their owner. `unreachable` is one whose server cannot be asked at the
 * moment, which says nothing about the file.
 */
export async function remoteFileState(url: string, signal?: AbortSignal): Promise<RemoteFileState> {
  try {
    const { ok, status } = await fetch(url, { method: "HEAD", signal });
    if (ok) return "shown";
    if (status === 503) return "checking";
    return status === 504 ? "unreachable" : "gone";
  } catch {
    return "gone";
  }
}

/**
 * The query for a file that did not load `failures` times: again and again while it is being checked, and
 * every now and then while its server cannot be asked, so that it appears once that one is back.
 */
export function remoteFileQuery(url: string, failures: number) {
  return {
    queryKey: ["media", "remote-file", url, failures],
    queryFn: ({ signal }: { signal: AbortSignal }) => remoteFileState(url, signal),
    enabled: failures > 0,
    refetchInterval: ({ state }: { state: { data?: RemoteFileState; dataUpdateCount: number } }) =>
      state.data === "unreachable"
        ? LONGEST_WAIT_MS
        : state.data === "checking" &&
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
  // One whose server cannot be asked looks like one that is not there: nobody here can do anything about it.
  const over = now === "unreachable" || (now === "shown" && failures > MOST_FAILURES);
  return { state: over ? ("gone" as const) : now, attempt: failures };
}
