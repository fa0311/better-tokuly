import { existsSync } from "node:fs";
import { join } from "node:path";
import { type FullConfig, request } from "@playwright/test";
import { runDir, writeJson } from "../../../tools/screens/run-files";
import { routeFiles } from "./routes";
import { seedWorld, worldFile } from "./world";

/**
 * Before the shots: the route files with their addresses (`routes.json`) and the seeded world
 * (`world.json`), for `--still` one for each worker (`worldFile`). A run directory that has a world
 * already (a part shot again with `--only`) keeps it, so the new shots show the same people.
 */
export default async function setup(config: FullConfig): Promise<void> {
  const dir = runDir();
  writeJson(join(dir, "routes.json"), await routeFiles());
  const worlds = process.env.TOKULY_SCREENS_STILL === "1" ? config.workers : 1;
  await Promise.all(
    Array.from({ length: worlds }, (_, worker) => makeWorld(config, worldFile(dir, worker))),
  );
}

async function makeWorld(config: FullConfig, worldFile: string): Promise<void> {
  if (existsSync(worldFile)) {
    console.error(`screens: the world of ${worldFile} again`);
    return;
  }
  const baseURL = config.projects[0]?.use.baseURL;
  const context = await request.newContext({ baseURL });
  const started = Date.now();
  try {
    const world = await seedWorld(context);
    writeJson(worldFile, world);
    console.error(
      `screens: world seeded in ${Math.round((Date.now() - started) / 1000)} s` +
        (world.gaps.length ? `, ${world.gaps.length} steps failed (see ${worldFile})` : ""),
    );
  } finally {
    await context.dispose();
  }
}
