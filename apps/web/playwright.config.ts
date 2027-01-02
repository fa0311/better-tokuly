import { defineConfig, type PlaywrightTestConfig } from "@playwright/test";
import { chromeArgs, e2eWorkers } from "./e2e/machine-gate";
import { outsideArgs, throughOutside } from "./e2e/outside";

/**
 * Browser tests against a running stack: the web app at `TOKULY_WEB_URL`
 * (default http://localhost:3000) with the API behind `/api`. They create
 * their own accounts and never depend on existing data, so they can run
 * against any environment where sign-up is open.
 *
 *   pnpm --filter @tokuly/web e2e                       # everything, phone and desktop
 *   pnpm --filter @tokuly/web e2e stamps --project=phone
 *   TOKULY_E2E_BROWSER=firefox pnpm --filter @tokuly/web e2e   # in Playwright's Firefox, or `webkit`
 */
// Playwright empties its output directory when a run starts. Several runs on
// one machine (people or agents working side by side) must not wipe each
// other's traces, so outside CI each run gets a directory of its own. The
// name is fixed here once: worker processes inherit it from the environment.
process.env.TOKULY_E2E_RUN ??= `run-${Date.now()}`;

/** What each engine starts with to meet the suite as Chrome does. */
const ENGINES = {
  chromium: {
    channel: "chrome",
    // Software WebGL so the map renders on machines without a GPU, the card's where the shared
    // development machine has one to spare (e2e/machine-gate.ts); containers often have a tiny
    // /dev/shm, which crashes renderers.
    launchOptions: { args: [...chromeArgs(), ...outsideArgs] },
  },
  firefox: {
    browserName: "firefox",
    launchOptions: {
      firefoxUserPrefs: {
        // A made-up camera and microphone that ask nobody (Chrome's: `fakeDevices` of e2e/machine-gate.ts).
        "media.navigator.streams.fake": true,
        "media.navigator.permission.disabled": true,
        "permissions.default.camera": 1,
        "permissions.default.microphone": 1,
        // The media server of a development pair offers a loopback address alone, which Firefox leaves out.
        "media.peerconnection.ice.loopback": true,
      },
    },
  },
  webkit: { browserName: "webkit" },
} satisfies Record<string, PlaywrightTestConfig["use"]>;

const engine = process.env.TOKULY_E2E_BROWSER ?? "chromium";
if (!Object.hasOwn(ENGINES, engine))
  throw new Error(
    `TOKULY_E2E_BROWSER is one of ${Object.keys(ENGINES).join(", ")}, not "${engine}"`,
  );

export default defineConfig({
  testDir: "./e2e",
  outputDir: process.env.CI ? "test-results" : `test-results/${process.env.TOKULY_E2E_RUN}`,
  fullyParallel: true,
  // On the shared development machine: a few slots for whole runs and fewer workers each.
  globalSetup: "./e2e/machine-gate.ts",
  workers: e2eWorkers(),
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["./e2e/skip-reasons.ts"]],
  timeout: 45_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: process.env.TOKULY_WEB_URL ?? "http://localhost:3000",
    ...ENGINES[engine as keyof typeof ENGINES],
    locale: "ja-JP",
    // The device's time zone. Accounts are on Asia/Tokyo unless a test changes that; running with
    // `TOKULY_E2E_TIMEZONE=Pacific/Kiritimati` (or `Pacific/Pago_Pago`) puts the device on another
    // day than the account, which nothing the app shows may depend on.
    timezoneId: process.env.TOKULY_E2E_TIMEZONE ?? "Asia/Tokyo",
    // Shibuya crossing, so map and distance features have somewhere to be.
    geolocation: { latitude: 35.6595, longitude: 139.7005, accuracy: 12 },
    permissions: ["geolocation", "notifications"],
    trace: "retain-on-failure",
    // The servers of the tests themselves have a CA nobody knows (e2e/outside.ts).
    ignoreHTTPSErrors: throughOutside,
  },
  projects: [
    { name: "phone", use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
  ],
});
