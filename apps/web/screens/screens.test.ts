import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { writeGallery } from "../../../tools/screens/gallery.ts";
import { ownServer, wrongDatabase } from "../../../tools/screens/own-server.ts";
import {
  outcome,
  type ShotRecord,
  shotFiles,
  writeJson,
} from "../../../tools/screens/run-files.ts";
import { pixelHash, wholePng } from "../../../tools/screens/screencap.ts";
import { catalogueProblems } from "./check.ts";

// The screenshot gallery's catalogue covers every route file (apps/web/screens/catalogue.ts).
it("has an entry for every route file and a file for every entry", async () => {
  expect(await catalogueProblems()).toEqual([]);
});

it("counts the pictures that exist and names the screens without one", () => {
  const dir = mkdtempSync(join(tmpdir(), "screens-"));
  const record = (screen: string, change: Partial<ShotRecord>, picture?: string) => {
    const files = shotFiles("app", screen);
    mkdirSync(dirname(join(dir, files.record)), { recursive: true });
    if (picture !== undefined) writeFileSync(join(dir, files.image), picture);
    writeJson(join(dir, files.record), {
      client: "app",
      screen,
      area: "chat",
      viewer: "me",
      url: "",
      finalUrl: "",
      image: files.image,
      problems: [],
      consoleErrors: [],
      pageErrors: [],
      failedRequests: [],
      milliseconds: 1,
      ...change,
    } satisfies ShotRecord);
  };
  try {
    record("taken.tsx", {}, "png");
    record("empty.tsx", {}, "");
    record("lost.tsx", {});
    record("secret.tsx", { image: "", secure: true });
    const screens = ["taken.tsx", "empty.tsx", "lost.tsx", "secret.tsx", "never-reached.tsx"];
    expect(outcome(dir, "app", screens)).toEqual({
      pictures: 1,
      missing: ["empty.tsx", "lost.tsx", "never-reached.tsx"],
    });
    expect(writeGallery(dir)).toEqual({ shots: 1, screens: 4, marked: 0 });
  } finally {
    rmSync(dir, { recursive: true });
  }
});

it("knows a running server of one's own by its pages, and the database it is seeded in", () => {
  const home = mkdtempSync(join(tmpdir(), "own-server-"));
  const run = join(home, "run");
  mkdirSync(run);
  const record = (name: string, web: number, pid: number) => {
    writeFileSync(
      join(run, `${name}.server`),
      `port=${web + 1}\nweb=${web}\nvalkey=3\ndatabase=tokuly_${name}\n`,
    );
    writeFileSync(join(run, `api-${name}.pid`), `${pid}\n`);
  };
  record("mine", 4100, process.pid);
  record("stopped", 4200, 2 ** 30);

  const mine = ownServer("http://localhost:4100", home);
  expect(mine).toEqual({ name: "mine", api: "http://127.0.0.1:4101", database: "tokuly_mine" });
  // The shared server, one that no longer runs, another machine's, a machine without servers.
  for (const url of ["http://localhost:53000", "http://localhost:4200", "https://example.com:4100"])
    expect(ownServer(url, home)).toBeUndefined();
  expect(ownServer("http://localhost:4100", join(home, "nothing"))).toBeUndefined();

  if (!mine) throw new Error("not found");
  expect(wrongDatabase(mine, "postgres://tokuly@127.0.0.1:5432/tokuly_mine")).toBeNull();
  for (const url of [undefined, "", "postgres://tokuly@127.0.0.1:5432/tokuly_dev"])
    expect(wrongDatabase(mine, url)).toMatch(/export TOKULY_E2E_DATABASE_URL=".+\/tokuly_mine"$/);
  rmSync(home, { recursive: true });
});

it("prints what it can do where it is asked for help, and makes nothing", () => {
  const home = mkdtempSync(join(tmpdir(), "screens-help-"));
  try {
    for (const app of ["web", "mobile"])
      for (const asked of [["--help"], ["--dark", "-h"]]) {
        const command = new URL(`../../${app}/screens/run.ts`, import.meta.url);
        const said = spawnSync("node", [fileURLToPath(command), ...asked], {
          encoding: "utf8",
          env: { ...process.env, TOKULY_DEV_HOME: home },
        });
        expect(said).toMatchObject({ status: 0, stderr: "" });
        expect(said.stdout).toContain(`pnpm --filter @tokuly/${app} screens --check`);
        expect(said.stdout).not.toContain("import");
      }
    expect(readdirSync(home)).toEqual([]);
  } finally {
    rmSync(home, { recursive: true });
  }
});

it("takes a screen of the device that was cut off for none", () => {
  const screen = (change: (pixels: Buffer) => void = () => {}) => {
    const raw = Buffer.alloc(16 + 4 * 6 * 4);
    raw.writeUInt32LE(4, 0);
    raw.writeUInt32LE(6, 4);
    change(raw.subarray(16));
    return raw;
  };
  const bar = { left: 0, top: 0, right: 4, bottom: 1 };
  const whole = pixelHash(screen(), [bar]);
  expect(whole).not.toBeNull();
  // The status bar is left out, the rest is not.
  expect(
    pixelHash(
      screen((pixels) => pixels.fill(9, 0, 16)),
      [bar],
    ),
  ).toBe(whole);
  expect(
    pixelHash(
      screen((pixels) => pixels.fill(9, 16, 20)),
      [bar],
    ),
  ).not.toBe(whole);
  for (const length of [0, 15, 16, 60, 111])
    expect(pixelHash(screen().subarray(0, length), [bar, null])).toBeNull();

  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64",
  );
  expect(wholePng(png)).toBe(true);
  expect(wholePng(png.subarray(0, 40))).toBe(false);
});
