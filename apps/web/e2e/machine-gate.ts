import childProcess, { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
import type { FullConfig } from "@playwright/test";
import { beginAccounts } from "./made-accounts.ts";

/**
 * Browsers on the shared development machine (docs/agents/environments/linux.md): a dozen agents
 * run them at once, a hundred browsers starve every test of CPU, and every test times out.
 * Everything that launches a browser (Playwright runs through `playwright.config.ts`, and
 * `tools/dev/shot.mjs` and `tools/dev/icons.mjs`) waits for a machine-wide slot (a `flock` held for
 * as long as the process lives, so one that is killed frees its slot by itself) and a run uses a
 * bounded number of workers. Only where `$TOKULY_DEV_HOME/run` exists: CI and other machines run as before.
 *
 * Slots: `runs` browser test runs (default 2) with `workers` workers each (default 3, one less for
 * every Android emulator that runs: a browser takes about 1.4 GB, see the memory budget in linux.md), and `shots` single-browser scripts (default 2). The holders are in
 * `$TOKULY_DEV_HOME/run/<pool>-slots/*.holder`.
 *
 * The GPU: WebGL (the map) renders in software (SwiftShader) unless the machine has a GPU Chrome can
 * use and a run gets one of the `gpu` leases (default 1: its browsers share the card's spare memory,
 * which other work on the machine may take). The run probes first, opening a real WebGL2 context, and
 * uses the GPU only when the renderer is the card; any failure means software, never a failed run.
 *
 * Settings: `TOKULY_E2E_RUNS`, `TOKULY_E2E_WORKERS`, `TOKULY_E2E_SHOTS`, `TOKULY_E2E_GPU` (`auto`, `on`, `off`),
 * `TOKULY_E2E_GPU_RUNS`, `TOKULY_E2E_GPU_MIN_FREE_MB` (default: 170 per browser plus 100), or the same keys in camel case in
 * `$TOKULY_DEV_HOME/e2e-gate.json`; `TOKULY_E2E_GATE=off` skips the slots (workers stay bounded;
 * `--workers` overrides them); `TOKULY_E2E_CHROME_FLAGS` adds Chrome flags.
 */
const devHome = process.env.TOKULY_DEV_HOME ?? join(homedir(), "tokuly-dev");
const runDir = join(devHome, "run");
const onMachine = !process.env.CI && existsSync(runDir);

type Key = "runs" | "workers" | "shots" | "gpuRuns" | "gpuMinFreeMb";
const envNames: Record<Key, string> = {
  runs: "TOKULY_E2E_RUNS",
  workers: "TOKULY_E2E_WORKERS",
  shots: "TOKULY_E2E_SHOTS",
  gpuRuns: "TOKULY_E2E_GPU_RUNS",
  gpuMinFreeMb: "TOKULY_E2E_GPU_MIN_FREE_MB",
};

function fileSettings(): Record<string, unknown> {
  try {
    return JSON.parse(readFileSync(join(devHome, "e2e-gate.json"), "utf8")) as Record<
      string,
      unknown
    >;
  } catch {
    return {};
  }
}

function setting(key: Key, fallback: number): number {
  const fromEnv = Number(process.env[envNames[key]]);
  if (fromEnv > 0) return fromEnv;
  const value = fileSettings()[key];
  return typeof value === "number" && value > 0 ? value : fallback;
}

/** How many of the machine's Android emulators run (tools/agent/machine/emulators.sh). */
function runningEmulators(): number {
  return readdirSync(runDir).filter((file) => {
    if (!/^emulator(-\d+)?\.pid$/.test(file)) return false;
    try {
      const pid = Number(readFileSync(join(runDir, file), "utf8").trim());
      return pid > 0 && process.kill(pid, 0); // throws when it is gone
    } catch {
      return false;
    }
  }).length;
}

/** Workers per run, or Playwright's own default off the machine. */
export function e2eWorkers(): number | undefined {
  if (!onMachine) return undefined;
  const base = setting("workers", 3);
  return Math.max(1, base - runningEmulators());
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

/**
 * The kernel's OOM killer takes the highest score first, and this container cannot lower one (every
 * process starts at 800): so the test runner, and the browsers and workers under it, are raised
 * to 1000, below which stay the shared services, Postgres among them.
 */
function yieldToServices(): void {
  if (!onMachine) return;
  try {
    writeFileSync("/proc/self/oom_score_adj", "1000");
  } catch {
    // not allowed: the default
  }
}

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Waits, on a Mac, until the browsers of a run fit beside the emulators and builds that run (`wait_for_room`). */
function roomForBrowsers(workers: number): Promise<unknown> {
  const machine = join(import.meta.dirname, "../../../tools/agent/machine/machine.sh");
  const asked = spawn(
    "bash",
    ["-c", '. "$0" && wait_for_room "browser-tests-$1"', machine, `${workers}`],
    {
      stdio: ["ignore", "ignore", "inherit"],
    },
  );
  return new Promise((done) => asked.once("close", done).once("error", done));
}

/**
 * One of `slots` machine-wide slots of a pool: waits for one, or with `wait: false` returns
 * `undefined` when all are taken. `release` frees it.
 */
async function takeSlot(
  pool: string,
  slots: number,
  what: string,
  {
    wait = true,
    workers,
  }: { wait?: boolean /** Of a test run: what it takes goes by them. */; workers?: number } = {},
): Promise<(() => Promise<void>) | undefined> {
  const dir = join(runDir, `${pool}-slots`);
  mkdirSync(dir, { recursive: true });
  let said = false;
  for (;;) {
    for (let slot = 1; slot <= slots; slot += 1) {
      const file = join(dir, String(slot));
      const holder = await tryLock(file);
      if (!holder) continue;
      if (workers) await roomForBrowsers(workers);
      writeFileSync(
        `${file}.holder`,
        `pid=${process.pid}${workers ? ` workers=${workers}` : ""} since=${new Date().toISOString()} worktree=${process.cwd()} command=${what}\n`,
      );
      if (said) console.error(`${pool}-gate: a slot is free, starting`);
      return async () => {
        rmSync(`${file}.holder`, { force: true });
        holder.stdin?.end();
      };
    }
    if (!wait) return undefined;
    if (!said) {
      const held = Array.from({ length: slots }, (_, i) => join(dir, `${i + 1}.holder`))
        .filter((file) => existsSync(file))
        .map((file) => readFileSync(file, "utf8").trim())
        .join("; ");
      console.error(
        `${pool}-gate: ${slots} browser ${pool === "playwright" ? "test runs are" : "scripts are"} using the machine (${held}); waiting for one`,
      );
      said = true;
    }
    await sleep(3000);
  }
}

/** A slot for a script that opens one browser (`tools/dev/shot.mjs`, `icons.mjs`); no waiting off the machine. */
export async function browserSlot(what: string): Promise<() => Promise<void>> {
  yieldToServices();
  await readPlaywrightsFeatures();
  if (!onMachine || process.env.TOKULY_E2E_GATE === "off") return async () => {};
  return (await takeSlot("shots", setting("shots", 2), what)) ?? (async () => {});
}

// --- the renderer ---------------------------------------------------------------------------

/** Software WebGL: slow, and the same everywhere. */
const softwareArgs = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
/**
 * The card through Vulkan (the GL/EGL paths of this container land on llvmpipe). SwiftShader stays
 * allowed: if the GPU process cannot start Chrome falls back to it instead of losing WebGL.
 */
const gpuArgs = ["--use-angle=vulkan", "--enable-unsafe-swiftshader"];
const webglArgs = ["--ignore-gpu-blocklist", "--enable-webgl"];

/** A camera and a microphone that need no device and ask nobody: a test pattern and a beep. */
export const fakeDevices = ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"];

/**
 * Chrome's arguments, the renderer this run chose among them (software until `chooseRenderer` says
 * GPU). Every Chrome this repository starts gets them, or `plainArgs`: launch options in a test file
 * replace the configuration's as a whole.
 */
export function chromeArgs(...more: string[]): string[] {
  const renderer = process.env.TOKULY_E2E_RENDERER === "gpu" ? gpuArgs : softwareArgs;
  return plainArgs(...renderer, ...webglArgs, ...more);
}

/** The same for a page that draws no WebGL. */
export function plainArgs(...more: string[]): string[] {
  const extra = (process.env.TOKULY_E2E_CHROME_FLAGS ?? "").split(/\s+/).filter(Boolean);
  return withNotificationsApart(["--disable-dev-shm-usage", ...more, ...extra]);
}

const DISABLED = "--disable-features=";
const SHARED_NOTIFICATIONS = "NativeNotifications";

/**
 * On a Mac every Chrome shares the system's notification centre, and one that closes empties it: the
 * notifications a test looks at would go as another worker's browser ends, and so would those of the
 * Chrome of whoever sits there. So a Chrome of ours keeps its notifications to itself there.
 *
 * Chrome hears only the last `--disable-features`, so all of them become one, Playwright's own
 * (`readPlaywrightsFeatures`) included.
 */
function withNotificationsApart(args: string[]): string[] {
  if (process.platform !== "darwin") return args;
  const features = [process.env.TOKULY_E2E_DISABLED_FEATURES, SHARED_NOTIFICATIONS];
  for (const arg of args) if (arg.startsWith(DISABLED)) features.push(arg.slice(DISABLED.length));
  return [
    ...args.filter((arg) => !arg.startsWith(DISABLED)),
    DISABLED + features.filter(Boolean).join(","),
  ];
}

/** Why `command` does not start: a Chrome on a Mac that would not keep its notifications to itself. */
export function refusal(
  command: string,
  args: readonly string[],
  platform: string = process.platform,
): string | undefined {
  if (platform !== "darwin" || !/\/(Google Chrome|Chromium)[^/]*$/.test(command)) return undefined;
  // Chrome hears only the last one.
  const features = args.findLast((arg) => arg.startsWith(DISABLED))?.slice(DISABLED.length);
  if (features?.split(",").includes(SHARED_NOTIFICATIONS)) return undefined;
  return (
    "This Chrome would share the Mac's notification centre, and empty it for whoever sits there when it " +
    "closes: give it the arguments of chromeArgs() or plainArgs() (apps/web/e2e/machine-gate.ts)."
  );
}

// Whoever loads this file (every Playwright configuration, in the runner and in each of its workers, and
// every script that opens a browser) starts no other Chrome, however it asks for one.
if (process.platform === "darwin") {
  const start = childProcess.spawn;
  childProcess.spawn = ((command: string, ...rest: unknown[]) => {
    const why = refusal(command, Array.isArray(rest[0]) ? rest[0] : []);
    if (why) throw new Error(why);
    return Reflect.apply(start, childProcess, [command, ...rest]);
  }) as typeof spawn;
  syncBuiltinESMExports();
}

/**
 * The features Playwright turns off, read from a Chrome it started and passed on to the workers
 * through the environment.
 */
async function readPlaywrightsFeatures(): Promise<void> {
  if (process.platform !== "darwin") return;
  const { chromium } = await import("@playwright/test");
  const server = await chromium.launchServer({
    channel: "chrome",
    headless: true,
    args: withNotificationsApart([]),
  });
  // Playwright's own argument comes before ours.
  const given = server.process().spawnargs.find((arg) => arg.startsWith(DISABLED));
  process.env.TOKULY_E2E_DISABLED_FEATURES = given?.slice(DISABLED.length) ?? "";
  await server.kill();
}

/** The card's free memory in MB, or undefined without `nvidia-smi` or a card. */
function gpuFreeMb(): number | undefined {
  try {
    const out = execFileSync(
      "nvidia-smi",
      ["--query-gpu=memory.free", "--format=csv,noheader,nounits"],
      { encoding: "utf8", timeout: 8000, stdio: ["ignore", "pipe", "ignore"] },
    );
    const mb = Number(out.split("\n")[0]?.trim());
    return Number.isFinite(mb) ? mb : undefined;
  } catch {
    return undefined;
  }
}

/** What a real WebGL2 context renders with when Chrome starts with the GPU arguments. */
async function probeRenderer(): Promise<string> {
  const { chromium } = await import("@playwright/test");
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: plainArgs(...gpuArgs, ...webglArgs),
    timeout: 30_000,
  });
  try {
    const page = await browser.newPage();
    return await page.evaluate(() => {
      const gl = document.createElement("canvas").getContext("webgl2");
      if (!gl) return "no WebGL2 context";
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      return String(
        info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
      );
    });
  } finally {
    await browser.close();
  }
}

/**
 * Decides this process's renderer, once, and passes it on to the workers through the environment.
 * Returns what to release at the end.
 */
export async function chooseRenderer(what: string, browsers = 1): Promise<() => Promise<void>> {
  const nothing = async () => {};
  const mode = process.env.TOKULY_E2E_GPU ?? String(fileSettings().gpu ?? "auto");
  process.env.TOKULY_E2E_RENDERER = "software";
  if (!onMachine || mode === "off" || !existsSync("/dev/dri/renderD128")) return nothing;
  const say = (text: string) => console.error(`gpu: ${text}`);
  const free = gpuFreeMb();
  // A test browser holds about 170 MB of the card (the emulator on the host GPU another 170).
  const need = setting("gpuMinFreeMb", browsers * 170 + 100);
  if (mode !== "on" && (free === undefined || free < need)) {
    say(
      `software WebGL (${free === undefined ? "no GPU answers" : `${free} MB free, ${need} needed`})`,
    );
    return nothing;
  }
  const release = await takeSlot("gpu", setting("gpuRuns", 1), what, { wait: false });
  if (!release) {
    say("software WebGL (another run has the GPU)");
    return nothing;
  }
  try {
    const renderer = await probeRenderer();
    if (/swiftshader|llvmpipe|software|no WebGL2/i.test(renderer)) throw new Error(renderer);
    process.env.TOKULY_E2E_RENDERER = "gpu";
    say(`WebGL on the card (${renderer}, ${free ?? "?"} MB free)`);
    return release;
  } catch (error) {
    say(`software WebGL (probe: ${String(error).split("\n")[0]})`);
    await release();
    return nothing;
  }
}

export default async function globalSetup({
  workers,
}: FullConfig): Promise<(() => Promise<void>) | undefined> {
  yieldToServices();
  await readPlaywrightsFeatures();
  if (!onMachine || process.env.TOKULY_E2E_GATE === "off") return beginAccounts();
  const what = process.argv.slice(2).join(" ");
  const releaseSlot = await takeSlot("playwright", setting("runs", 2), what, { workers });
  const releaseGpu = releaseSlot ? await chooseRenderer(what, workers) : undefined;
  const deleteAccounts = await beginAccounts();
  return async () => {
    await deleteAccounts();
    await releaseGpu?.();
    await releaseSlot?.();
  };
}
