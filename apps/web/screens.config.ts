import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

/**
 * The screenshot gallery (`pnpm --filter @tokuly/web screens`, docs/develop/testing.md): the
 * browser tests' setup (the machine's gate and workers, Chrome's flags, locale, time zone,
 * geolocation, the phone and desktop projects) photographing every screen of
 * `screens/catalogue.ts` in a world seeded for the run. `screens/run.ts` starts it.
 */
export default defineConfig({
  ...base,
  testDir: "./screens",
  testMatch: process.env.TOKULY_SCREENS_STILL === "1" ? "still.spec.ts" : "capture.spec.ts",
  outputDir: `${process.env.TOKULY_SCREENS_DIR ?? "test-results/screens"}/playwright`,
  globalSetup: ["./e2e/machine-gate.ts", "./screens/setup.ts"],
  // Seeding the world uploads and processes videos.
  globalTimeout: 0,
  timeout: 90_000,
  retries: 0,
  reporter: [["dot"]],
  use: {
    ...base.use,
    colorScheme: process.env.TOKULY_SCREENS_DARK === "1" ? "dark" : "light",
    trace: "off",
  },
});
