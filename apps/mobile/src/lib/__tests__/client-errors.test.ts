/**
 * What the app sends of its own errors, in a release build: written down before it is sent, sent
 * again at the next start, to the server it happened on, and not at all once turned off.
 */
const mockSend = jest.fn();
const mockFiles = new Map<string, string>();
let mockChoice: string | null = null;
let mockCrashes: { name: string; stack: string; release: string }[] = [];

jest.mock("#/lib/api", () => ({
  api: () => ({ service: () => ({ reportClientError: mockSend }) }),
}));
jest.mock("#/lib/config", () => ({ SERVER_URL: "https://tokuly.example" }));
jest.mock("expo-router", () => ({ useSegments: () => [] }));
jest.mock("#/platform/crash-log", () => ({ takeCrashes: async () => mockCrashes }));
jest.mock("#/platform/device", () => ({
  appVersion: "0.4.1",
  deviceClass: "phone",
  osKind: "android",
  osName: "Android 15",
}));
jest.mock("#/platform/secure-storage", () => ({
  readSecureNow: () => mockChoice,
  writeSecure: async () => {},
}));
jest.mock("expo-file-system", () => {
  class File {
    name: string;
    constructor(_: unknown, name: string) {
      this.name = name;
    }
    get exists() {
      return mockFiles.has(this.name);
    }
    writeSync(text: string) {
      mockFiles.set(this.name, text);
    }
    textSync() {
      return mockFiles.get(this.name);
    }
    delete() {
      mockFiles.delete(this.name);
    }
  }
  class Directory {
    exists = true;
    create() {}
    list() {
      return [...mockFiles.keys()].map((name) => new File(this, name));
    }
  }
  return { File, Directory, Paths: { document: "" } };
});

let onError: (error: unknown, isFatal?: boolean) => void = () => {};
let onUnhandled: (id: number, rejection: unknown) => void = () => {};
const reactNative = jest.fn();
const settle = () => new Promise<void>((resolve) => setImmediate(() => resolve()));

/** One start of a release build. */
function start(): void {
  jest.resetModules();
  Object.assign(globalThis, {
    ErrorUtils: {
      getGlobalHandler: () => reactNative,
      setGlobalHandler: (handler: typeof onError) => {
        onError = handler;
      },
    },
    HermesInternal: {
      enablePromiseRejectionTracker: (options: { onUnhandled: typeof onUnhandled }) => {
        onUnhandled = options.onUnhandled;
      },
    },
  });
  require("../client-errors").watchClientErrors();
}

beforeAll(() => Object.assign(globalThis, { __DEV__: false }));
afterAll(() => Object.assign(globalThis, { __DEV__: true }));
beforeEach(() => {
  mockSend.mockReset().mockResolvedValue({});
  reactNative.mockReset();
  mockFiles.clear();
  mockChoice = null;
  mockCrashes = [];
});

it("writes a fatal error down before React Native ends the app, and sends it at the next start", async () => {
  start();
  mockSend.mockReturnValue(new Promise(() => {}));
  reactNative.mockImplementation(() => expect(mockFiles.size).toBe(1));
  onError(new TypeError('"hana" is not a function'), true);
  expect(reactNative).toHaveBeenCalledTimes(1);
  expect([...mockFiles.values()][0]).not.toContain("hana");

  mockSend.mockReset().mockResolvedValue({});
  start();
  await settle();
  expect(mockSend).toHaveBeenCalledTimes(1);
  expect(mockSend.mock.calls[0][0]).toMatchObject({
    name: "TypeError",
    message: '"…" is not a function',
    release: "0.4.1",
    os: "Android 15",
  });
  expect(mockFiles.size).toBe(0);
});

it("reports a promise nobody handled, and a crash below JavaScript with the version it hit", async () => {
  mockCrashes = [
    {
      name: "java.lang.IllegalStateException",
      stack: "at app.tokuly.trim.Trimmer.start(Trimmer.kt:41)",
      release: "0.4.0",
    },
  ];
  start();
  await settle();
  onUnhandled(1, new RangeError("boom"));
  await settle();
  expect(
    mockSend.mock.calls.map(([report]) => [report.name, report.release, report.stack]),
  ).toEqual([
    ["java.lang.IllegalStateException", "0.4.0", "at app.tokuly.trim.Trimmer.start(Trimmer.kt:41)"],
    ["RangeError", "0.4.1", expect.any(String)],
  ]);
});

it("sends nothing once turned off, and forgets what waited", async () => {
  mockFiles.set("1.json", JSON.stringify({ server: "https://tokuly.example", report: {} }));
  mockCrashes = [{ name: "ANR", stack: "", release: "0.4.0" }];
  mockChoice = "off";
  start();
  await settle();
  onError(new Error("boom"));
  onUnhandled(1, new Error("boom"));
  await settle();
  expect(mockSend).not.toHaveBeenCalled();
  expect(mockFiles.size).toBe(0);
});

it("never tells one server what happened on another", async () => {
  mockFiles.set("1.json", JSON.stringify({ server: "https://other.example", report: {} }));
  start();
  await settle();
  expect(mockSend).not.toHaveBeenCalled();
  expect(mockFiles.size).toBe(0);
});
