#!/usr/bin/env node
// On a Mac every Chrome of ours keeps its notifications to itself (`apps/web/e2e/machine-gate.ts`): one that
// would not is refused there, and whatever starts a browser loads that file.
import { equal, match } from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { refusal } from "../../apps/web/e2e/machine-gate.ts";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const why = (args, command = CHROME, platform = "darwin") => refusal(command, args, platform);

test("a Chrome without the switch does not start on a Mac", () => {
  match(why([]), /chromeArgs\(\)/);
  match(why(["--headless", "--disable-features=Translate"]), /notification centre/);
  match(why([], "/x/Chromium.app/Contents/MacOS/Chromium"), /notification centre/);
  // Chrome hears only the last of them.
  match(
    why(["--disable-features=NativeNotifications", "--disable-features=Translate"]),
    /notification centre/,
  );
});

test("one with it does, and so does everything else", () => {
  equal(
    why(["--disable-features=Translate", "--disable-features=Translate,NativeNotifications"]),
    undefined,
  );
  equal(why([], "flock"), undefined);
  equal(why([], "/opt/google/chrome/chrome", "linux"), undefined);
});

test("whatever starts a browser loads the file that sees to it", () => {
  const files = execFileSync("git", ["ls-files", "*.ts", "*.tsx", "*.mjs", "*.js", "*.cjs"], {
    encoding: "utf8",
  });
  const starts = files
    .split("\n")
    .filter((file) => file && !file.endsWith("machine-gate.ts"))
    .filter((file) => {
      const text = readFileSync(file, "utf8");
      return (
        /from "(@playwright\/test|playwright(-core)?|puppeteer(-core)?)"/.test(text) &&
        /\bdefineConfig\(|\b(chromium|puppeteer)\.\w*(launch|connect)/i.test(text)
      );
    });
  equal(
    starts.includes("tools/dev/shot.mjs") && starts.includes("apps/web/playwright.config.ts"),
    true,
  );
  for (const file of starts) match(readFileSync(file, "utf8"), /machine-gate/, file);
});
