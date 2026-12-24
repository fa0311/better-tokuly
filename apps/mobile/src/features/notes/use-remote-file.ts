import { useQuery } from "@tanstack/react-query";
import { remoteFileQuery, remoteFileShown } from "@tokuly/core/media";
import { useState } from "react";

/**
 * A picture or a video of another server, which this one checks before it shows it: how it stands
 * with it, the `key` of its element (a new one when it is to load again), and what to call when it
 * did not load.
 */
export function useRemoteFile(url: string) {
  const [failures, setFailures] = useState(0);
  const { data } = useQuery(remoteFileQuery(url, failures));
  return { ...remoteFileShown(failures, data), failed: () => setFailures((count) => count + 1) };
}
