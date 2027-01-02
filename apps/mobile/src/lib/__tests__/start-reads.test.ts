import { readdirSync } from "node:fs";
import { join } from "node:path";

// The styles are the build's own.
jest.mock("../../../global.css", () => ({}));

const APP = join(__dirname, "../../../app");

/** What a phone's secure storage says of an entry it can no longer read (`DecryptException`). */
const refuses = () => {
  throw new Error("Could not decrypt the value for key");
};

/** Loads what the app loads before its first screen, as a release build does. */
function load(): void {
  const development = Reflect.get(globalThis, "__DEV__");
  Reflect.set(globalThis, "__DEV__", false);
  try {
    jest.isolateModules(() => {
      const store = require("expo-secure-store");
      store.getItem.mockImplementation(refuses);
      store.getItemAsync.mockImplementation(async () => refuses());
      require("#/features/map/background-report");
      require("#/features/chat/calls/ring-in-background");
      require("#/features/widget/refresh");
      for (const file of readdirSync(APP, { recursive: true, encoding: "utf8" }))
        if (file.endsWith(".tsx")) require(join(APP, file));
    });
  } finally {
    Reflect.set(globalThis, "__DEV__", development);
  }
}

it("loads everything of a start while the phone's secure storage cannot be read", () => {
  expect(load).not.toThrow();
}, 60_000);
