import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/** What a test says when its browser, or the server it asks, is gone. */
const GONE =
  /page crashed|target crashed|has been closed|browser (?:closed|disconnected)|ERR_CONNECTION_REFUSED|ERR_CONNECTION_RESET|ECONNREFUSED|ECONNRESET/i;
/** A browser that was stopped between two tests fails the one after. */
const BEFORE_MS = 60_000;

const guardLog = join(
  process.env.TOKULY_DEV_HOME ?? join(homedir(), "tokuly-dev"),
  "logs/memguard.log",
);

/**
 * Why a test failed when the shared machine took its browser or its web server away: the lines the memory
 * guard (`tools/agent/machine/memguard.sh`) wrote about it while the test ran. Nothing where the errors
 * speak of something else, where the guard stopped nothing then, and off the machine.
 */
export function stoppedByMachine(
  errors: readonly (string | undefined)[],
  since: number,
  log = guardLog,
): string | undefined {
  if (!errors.some((error) => error && GONE.test(error)) || !existsSync(log)) return undefined;
  const lines = readFileSync(log, "utf8")
    .split("\n")
    .filter((line) => {
      if (!/: stopping (?:test browser|extra web server) /.test(line)) return false;
      // `2026-01-31 21:34:49 …`, in the machine's own time.
      return Date.parse(line.slice(0, 19).replace(" ", "T")) >= since - BEFORE_MS;
    });
  if (lines.length === 0) return undefined;
  return [
    "This machine was short of memory, and its guard stopped a browser or a server while this test ran:",
    ...lines.map((line) => `  ${line}`),
    `Run the test again when there is room (${log}).`,
  ].join("\n");
}
