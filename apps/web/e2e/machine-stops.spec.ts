import { writeFileSync } from "node:fs";
import { stoppedByMachine } from "./machine-stops";
import { expect, test } from "./support";

// biome-ignore lint/correctness/noEmptyPattern: Playwright reads a fixture's dependencies from this pattern.
test("a browser the memory guard stopped is told apart from a fault of the page", ({}, testInfo) => {
  const log = testInfo.outputPath("memguard.log");
  writeFileSync(
    log,
    [
      "2026-01-31 10:00:00 pressure level 2: stopping test browser Chrome (0.2 GB alone) pid 1",
      "2026-01-31 12:00:05 pressure level 2: stopping compiler rustc (2.0 GB alone) pid 2",
      "2026-01-31 12:00:10 pressure level 2: stopping test browser Chrome (0.2 GB alone) pid 3",
      "2026-01-31 12:00:20 memguard alive: pressure level 1, nothing stopped",
      "",
    ].join("\n"),
  );
  const began = Date.parse("2026-01-31T12:00:00");
  const said = stoppedByMachine(["Error: page.goto: Page crashed"], began, log);
  expect(said).toContain("pid 3");
  expect(said).not.toMatch(/pid [12]\b/);
  expect(stoppedByMachine(["expect(locator).toBeVisible() failed"], began, log)).toBeUndefined();
  expect(stoppedByMachine(["Page crashed"], began + 3_600_000, log)).toBeUndefined();
});
