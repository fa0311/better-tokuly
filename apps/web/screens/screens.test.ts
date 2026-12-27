import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { writeGallery } from "../../../tools/screens/gallery.ts";
import {
  outcome,
  type ShotRecord,
  shotFiles,
  writeJson,
} from "../../../tools/screens/run-files.ts";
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
