import { defineConfig } from "@playwright/test";
import { e2eWorkers } from "../web/e2e/machine-gate";

/**
 * The studio's front end in Chrome, against a running stack
 * (`VITE_TOKULY_URL`, the web app's origin; Vite builds the page and serves it). In a browser the
 * studio keeps nothing between starts; the shell's keychain is not there.
 * The tests make their own accounts.
 *
 * `VITE_TOKULY_URL` is the server's public URL (`TOKULY_PUBLIC_URL`): the server links
 * widget pages there, and the studio previews only pages of its own server. Use a
 * production build of the web: the preview loads its widget page.
 *
 *   VITE_TOKULY_URL=http://localhost:3000 pnpm --filter @tokuly/studio e2e
 */
// The studio draws no WebGL: no GPU for its tests.
process.env.TOKULY_E2E_GPU ??= "off";

/** Beside `dist`, which the desktop app is made from. */
const BUILT = "node_modules/.e2e";
const port = Number(process.env.TOKULY_STUDIO_PORT ?? 1420);

export default defineConfig({
  testDir: "./e2e",
  outputDir: process.env.CI ? "test-results" : `test-results/run-${Date.now()}`,
  // On the shared development machine: a slot of the browser test gate, and fewer workers.
  globalSetup: "../web/e2e/machine-gate.ts",
  workers: e2eWorkers(),
  forbidOnly: Boolean(process.env.CI),
  reporter: [["list"]],
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: `http://localhost:${port}`,
    channel: "chrome",
    locale: "ja-JP",
    timezoneId: "Asia/Tokyo",
    viewport: { width: 1280, height: 800 },
    permissions: ["clipboard-read", "clipboard-write"],
    trace: "retain-on-failure",
    launchOptions: { args: ["--disable-dev-shm-usage"] },
  },
  // Built, not from the dev server: that one finds the page's dependencies while the first test already
  // loads it, and answers 504 until it has them all. A development build, which knows its server without asking.
  webServer: {
    command: `pnpm exec vite build --mode development --outDir ${BUILT} && pnpm exec vite preview --outDir ${BUILT} --port ${port} --strictPort`,
    env: { NODE_ENV: "development" },
    timeout: 180_000,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
  },
});
