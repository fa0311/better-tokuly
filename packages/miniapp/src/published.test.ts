import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { afterAll, beforeAll, expect, test } from "vitest";
import { type Outside, outside } from "../scripts/outside.ts";

let world: Outside;
beforeAll(async () => {
  world = await outside();
}, 60_000);
afterAll(() => world?.remove());

test("the package holds what a developer installs: built files, their types, the guide and licence", async () => {
  expect((await readdir(world.sdk)).sort()).toEqual([
    "LICENSE",
    "README.md",
    "dist",
    "package.json",
  ]);
  const built = await readdir(join(world.sdk, "dist"));
  for (const file of ["index.js", "index.d.ts", "protocol.js", "protocol.d.ts", "api"])
    expect(built).toContain(file);
  expect(await readdir(join(world.sdk, "dist/api"))).toEqual(
    expect.arrayContaining(["chat.js", "chat.d.ts", "geo.js", "geo.d.ts"]),
  );
  const manifest = JSON.parse(await readFile(join(world.sdk, "package.json"), "utf8"));
  expect(manifest.private).toBeUndefined();
  expect(manifest.exports["."]).toEqual({ types: "./dist/index.d.ts", default: "./dist/index.js" });
  // Versions npm understands, none of the workspace's own words for them.
  for (const version of Object.values(manifest.dependencies)) expect(version).toMatch(/^[\^~]?\d/);
  // The generated API is in the package: nothing a developer installs is this repository's own.
  expect(Object.keys(manifest.dependencies).filter((name) => name.startsWith("@tokuly/"))).toEqual(
    [],
  );
});

test.each(["dates", "five"] as const)(
  "the sample %s builds against the package",
  async (sample) => {
    const folder = await world.build(sample, ["https://tokuly.example"]);
    const assets = await readdir(join(folder, "dist/assets"));
    const script = assets.find((name) => name.endsWith(".js")) ?? "";
    expect(await readFile(join(folder, "dist/assets", script), "utf8")).toContain(
      "https://tokuly.example",
    );
  },
  60_000,
);
