import { readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/** A server of one's own (`dev.sh api-here`), as `tools/agent/machine/own-server.sh` wrote it down. */
export interface OwnServer {
  name: string;
  /** Where its API listens. */
  api: string;
  /** Its PostgreSQL database. */
  database: string;
}

const devHome = () => process.env.TOKULY_DEV_HOME ?? join(homedir(), "tokuly-dev");

/** Whether the process a pid file names runs. */
function runs(pidFile: string): boolean {
  try {
    process.kill(Number(readFileSync(pidFile, "utf8")), 0);
    return true;
  } catch {
    return false;
  }
}

/** The running server of one's own whose pages are at `webUrl`; none for the shared one, CI's or another machine's. */
export function ownServer(webUrl: string, home = devHome()): OwnServer | undefined {
  const { hostname, port } = new URL(webUrl);
  if (!/^(localhost|127\.0\.0\.1|\[::1\]|.+\.localhost)$/.test(hostname)) return undefined;
  const run = join(home, "run");
  let files: string[] = [];
  try {
    files = readdirSync(run).filter((file) => file.endsWith(".server"));
  } catch {
    // No development servers on this machine.
  }
  for (const file of files) {
    const name = file.slice(0, -".server".length);
    const facts = Object.fromEntries(
      readFileSync(join(run, file), "utf8")
        .split("\n")
        .map((line) => line.split("=", 2)),
    );
    if (facts.web === port && facts.database && runs(join(run, `api-${name}.pid`)))
      return { name, api: `http://127.0.0.1:${facts.port}`, database: facts.database };
  }
  return undefined;
}

/**
 * The world is seeded through the server and, for what no API makes, in its database. Says what to
 * set when `databaseUrl` (`TOKULY_E2E_DATABASE_URL`) is not the database of `server`: those rows
 * would go into the shared development database, or somebody else's.
 */
export function wrongDatabase(server: OwnServer, databaseUrl: string | undefined): string | null {
  const named = databaseUrl ? new URL(databaseUrl).pathname.slice(1) : "";
  if (named === server.database) return null;
  return (
    `the server is your own (${server.name}, database ${server.database}) and TOKULY_E2E_DATABASE_URL ` +
    `${named ? `names ${named}` : "is not set"}. After \`eval "$(tools/agent/scratch.sh env)"\` set it:\n` +
    `  export TOKULY_E2E_DATABASE_URL="\${TOKULY_DATABASE_URL%/*}/${server.database}"`
  );
}
