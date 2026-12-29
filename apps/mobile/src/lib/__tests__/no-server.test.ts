import { readdirSync } from "node:fs";
import { join } from "node:path";

// The styles are the build's own.
jest.mock("../../../global.css", () => ({}));

const SCREENS = join(__dirname, "../../../app");

/**
 * A build for people offers no server until one is chosen: at the first start, and again once the
 * app's data was cleared. Every screen is loaded as the app starts, so none may need one by then.
 */
it("loads every screen of a build for people while no server is chosen", () => {
  const built = process.env.EXPO_PUBLIC_TOKULY_URL;
  delete process.env.EXPO_PUBLIC_TOKULY_URL;
  const development = Reflect.get(globalThis, "__DEV__");
  Reflect.set(globalThis, "__DEV__", false);
  try {
    jest.isolateModules(() => {
      expect(require("../config").SERVER_URL).toBe("");
      for (const file of readdirSync(SCREENS, { recursive: true, encoding: "utf8" }))
        if (file.endsWith(".tsx")) require(join(SCREENS, file));
    });
  } finally {
    Reflect.set(globalThis, "__DEV__", development);
    if (built !== undefined) process.env.EXPO_PUBLIC_TOKULY_URL = built;
  }
}, 60_000);
