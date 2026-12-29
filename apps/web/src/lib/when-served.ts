import { untilNextTry } from "@tokuly/api/reach";
import { serves } from "./deploy";

/** Code that keeps failing though the server is there is asked for ever more rarely, until this long went well. */
const CALM_MS = 60_000;

let tries = 0;
let triedAtMs = 0;

/**
 * Calls `again` once the server hands out this build's code: for a piece of it that did not arrive.
 * It is asked with growing waits, and at once when the device is back online. A build that is gone
 * has the page move on to the current one (`serves`). The returned function stops asking.
 */
export function whenServed(again: () => void): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let current = true;
  const stop = () => {
    current = false;
    clearTimeout(timer);
    window.removeEventListener("online", ask);
  };
  const ask = async () => {
    clearTimeout(timer);
    const served = await serves();
    if (!current) return;
    if (!served) return wait();
    stop();
    again();
  };
  const wait = () => {
    if (Date.now() - triedAtMs > CALM_MS) tries = 0;
    const waitMs = untilNextTry(tries++);
    triedAtMs = Date.now() + waitMs;
    clearTimeout(timer);
    timer = setTimeout(ask, waitMs);
  };
  window.addEventListener("online", ask);
  wait();
  return stop;
}
