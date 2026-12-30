import { useState } from "react";

/**
 * Whether the network is what a failure is put down to, as it was first said of this error: a network
 * that is back takes no line away over the button for another try, which would move under the finger.
 * The next answer brings its own words.
 */
export function useSaid(error: unknown, offline: boolean): boolean {
  const [said, setSaid] = useState({ error, offline });
  const stands = offline || (said.error === error && said.offline);
  if (said.error !== error || said.offline !== stands) setSaid({ error, offline: stands });
  return stands;
}
