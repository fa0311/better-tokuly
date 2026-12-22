import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// The stack's database, for state no API makes (a prompt that already reached people, an account
// from before sign-up asked for a birthdate).

const REPO = fileURLToPath(new URL("../../..", import.meta.url));

/**
 * Runs SQL on the stack's database: `TOKULY_E2E_DATABASE_URL` when set (an API of one's
 * own, e.g. `tools/agent/machine/dev.sh api-here`), otherwise the Compose stack's Postgres.
 */
export function sql(query: string): string {
  const url = process.env.TOKULY_E2E_DATABASE_URL;
  const [command, args] = url
    ? ["psql", [url]]
    : ["docker", ["compose", "exec", "-T", "postgres", "psql", "-U", "tokuly", "-d", "tokuly"]];
  return execFileSync(command, [...args, "-qAtX", "-v", "ON_ERROR_STOP=1", "-c", query], {
    cwd: REPO,
    encoding: "utf8",
  }).trim();
}
