import { existsSync } from "node:fs";
import { join } from "node:path";
import { chromium, type FullConfig, request } from "@playwright/test";
import { runDir, writeJson } from "../../../tools/screens/run-files";
import { chromeArgs } from "../e2e/machine-gate";
import { routeFiles } from "./routes";
import { seedWorld } from "./world";

/**
 * Before the shots: the route files with their addresses (`routes.json`) and the seeded world
 * (`world.json`). A run directory that has a world already (a part shot again with `--only`)
 * keeps it, so the new shots show the same people.
 */
export default async function setup(config: FullConfig): Promise<void> {
  const dir = runDir();
  writeJson(join(dir, "routes.json"), await routeFiles());
  const worldFile = join(dir, "world.json");
  if (existsSync(worldFile)) {
    console.error(`screens: the world of ${worldFile} again`);
    return;
  }
  const baseURL = config.projects[0]?.use.baseURL;
  const context = await request.newContext({ baseURL });
  // Only for a test video where ffmpeg is missing.
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: chromeArgs() });
  const started = Date.now();
  try {
    const world = await seedWorld(context, browser);
    writeJson(worldFile, world);
    console.error(
      `screens: world seeded in ${Math.round((Date.now() - started) / 1000)} s` +
        (world.gaps.length ? `, ${world.gaps.length} steps failed (see world.json)` : ""),
    );
  } finally {
    await browser.close();
    await context.dispose();
  }
}
