import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/**
 * Browser tests on the shared development machine (docs/agents/environments/linux.md): a dozen
 * agents run them at once, a hundred browsers starve every test of CPU, and every test times out.
 * A run waits for one of a few machine-wide slots (a `flock` held for as long as the run lives,
 * so a run that is killed frees its slot by itself) and runs with a bounded number of workers.
 * Only where `$TOKULY_DEV_HOME/run` exists: CI and other machines run as before.
 *
 * The limits: `TOKULY_E2E_RUNS` (default 2) and `TOKULY_E2E_WORKERS` (default 4), or the same keys
 * in `$TOKULY_DEV_HOME/e2e-gate.json`; `TOKULY_E2E_GATE=off` skips the slot (workers stay bounded;
 * `--workers` overrides them). The holders are in `$TOKULY_DEV_HOME/run/playwright-slots/*.holder`.
 */
const devHome = process.env.TOKULY_DEV_HOME ?? join(homedir(), "tokuly-dev");
const slotDir = join(devHome, "run", "playwright-slots");
const onMachine = !process.env.CI && existsSync(join(devHome, "run"));

function setting(key: "runs" | "workers", fallback: number): number {
  const fromEnv = Number(process.env[`TOKULY_E2E_${key.toUpperCase()}`]);
  if (fromEnv > 0) return fromEnv;
  try {
    const file = JSON.parse(readFileSync(join(devHome, "e2e-gate.json"), "utf8")) as Record<
      string,
      unknown
    >;
    if (typeof file[key] === "number" && file[key] > 0) return file[key];
  } catch {
    // no file: the default
  }
  return fallback;
}

/** Workers per run, or Playwright's own default off the machine. */
export function e2eWorkers(): number | undefined {
  return onMachine ? setting("workers", 4) : undefined;
}

/** Tries one slot: the lock is held by a `flock` child until its stdin closes (or this process dies). */
function tryLock(file: string): Promise<ChildProcess | null> {
  return new Promise((resolve) => {
    const child = spawn("flock", ["-n", file, "sh", "-c", "echo locked; exec cat"], {
      stdio: ["pipe", "pipe", "ignore"],
    });
    child.on("error", () => resolve(null));
    child.on("exit", () => resolve(null));
    child.stdout?.once("data", () => resolve(child));
  });
}

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

export default async function globalSetup(): Promise<(() => Promise<void>) | undefined> {
  if (!onMachine || process.env.TOKULY_E2E_GATE === "off") return undefined;
  const slots = setting("runs", 2);
  mkdirSync(slotDir, { recursive: true });
  let said = false;
  for (;;) {
    for (let slot = 1; slot <= slots; slot += 1) {
      const file = join(slotDir, String(slot));
      const holder = await tryLock(file);
      if (!holder) continue;
      writeFileSync(
        `${file}.holder`,
        `pid=${process.pid} since=${new Date().toISOString()} worktree=${process.cwd()} command=${process.argv.slice(2).join(" ")}\n`,
      );
      if (said) console.error("playwright-gate: a slot is free, starting");
      return async () => {
        rmSync(`${file}.holder`, { force: true });
        holder.stdin?.end();
      };
    }
    if (!said) {
      const held = Array.from({ length: slots }, (_, i) => join(slotDir, `${i + 1}.holder`))
        .filter((file) => existsSync(file))
        .map((file) => readFileSync(file, "utf8").trim())
        .join("; ");
      console.error(
        `playwright-gate: ${slots} browser test runs are using the machine (${held}); waiting for one`,
      );
      said = true;
    }
    await sleep(3000);
  }
}
