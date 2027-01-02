/**
 * What the app sends of its own errors, in a release build: written down before it is sent, sent
 * again at the next start, to the server it happened on, and not at all once turned off.
 */
const mockSend = jest.fn();
const mockFiles = new Map<string, string>();
let mockChoice: string | null = null;
/** The phone's secure storage cannot be read. */
let mockUnreadable = false;
let mockServer = "https://tokuly.example";
let mockCrashes: { name: string; stack: string; release: string }[] = [];

jest.mock("@tokuly/api", () => ({
  ...jest.requireActual("@tokuly/api"),
  createApi: () => ({
    session: { assumeSignedOut: () => {} },
    service: () => ({ reportClientError: mockSend }),
  }),
}));
jest.mock("#/lib/config", () => ({
  get SERVER_URL() {
    return mockServer;
  },
}));
jest.mock("#/platform/crash-log", () => ({ takeCrashes: async () => mockCrashes }));
jest.mock("#/platform/device", () => ({
  appVersion: "0.4.1",
  deviceClass: "phone",
  osKind: "android",
  osName: "Android 15",
}));
jest.mock("#/platform/secure-storage", () => ({
  readSecureNow: () => {
    if (mockUnreadable) throw new Error("Could not decrypt the value");
    return mockChoice;
  },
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

/** One start of a release build, as far as `load` takes it. */
function start(load = () => void require("../watch-client-errors")): void {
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
  load();
}

beforeAll(() => Object.assign(globalThis, { __DEV__: false }));
afterAll(() => Object.assign(globalThis, { __DEV__: true }));
beforeEach(() => {
  mockSend.mockReset().mockResolvedValue({});
  reactNative.mockReset();
  mockFiles.clear();
  mockChoice = null;
  mockUnreadable = false;
  mockServer = "https://tokuly.example";
  mockCrashes = [];
});
afterEach(() => jest.useRealTimers());

it("writes a fatal error down before React Native ends the app, and sends it at the next start", async () => {
  jest.useFakeTimers();
  start();
  await jest.advanceTimersByTimeAsync(0);
  mockSend.mockReturnValue(new Promise(() => {}));
  reactNative.mockImplementation(() => expect(mockFiles.size).toBe(1));
  onError(new TypeError('"hana" is not a function'), true);
  expect(mockFiles.size).toBe(1);
  // A server that does not answer keeps no app that failed on the screen.
  await jest.advanceTimersByTimeAsync(3_000);
  expect(reactNative).toHaveBeenCalledTimes(1);
  jest.useRealTimers();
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

it("ends an app that fails at every start only once what it has to tell was sent", async () => {
  const fails = (): undefined => {
    require("../watch-client-errors");
    onError(new TypeError("the start failed"), true);
  };
  const answers: (() => void)[] = [];
  mockSend.mockImplementation(() => new Promise((resolve) => answers.push(() => resolve({}))));
  mockFiles.set(
    "1.json",
    JSON.stringify({ server: "https://tokuly.example", report: { name: "Earlier" } }),
  );
  start(fails);
  expect(reactNative).not.toHaveBeenCalled();
  await settle();
  // What the start before left, and what ended this one.
  expect(mockSend.mock.calls.map(([report]) => report.name)).toEqual(["Earlier", "TypeError"]);
  answers[0]?.();
  await settle();
  expect(reactNative).not.toHaveBeenCalled();
  answers[1]?.();
  await settle();
  expect(reactNative).toHaveBeenCalledTimes(1);
  expect(mockFiles.size).toBe(0);
});

it("is the first of the app to run: what the rest throws while it loads finds it watching", () => {
  const broken = () => {
    throw new Error("could not load");
  };
  for (const name of ["#/lib/intl", "#/lib/i18n", "#/lib/api", "#/features/session/vault"])
    jest.doMock(name, broken);
  onError = () => {};
  const before = onError;
  try {
    expect(() => start(() => void require("../../../index"))).toThrow("could not load");
  } finally {
    for (const name of ["#/lib/intl", "#/lib/i18n", "#/lib/api", "#/features/session/vault"])
      jest.dontMock(name);
  }
  expect(onError).not.toBe(before);
});

it("sends nothing while the phone cannot say whether it may, and keeps what waits", async () => {
  mockFiles.set("1.json", JSON.stringify({ server: "https://tokuly.example", report: {} }));
  mockUnreadable = true;
  start();
  onError(new TypeError("boom"), true);
  await settle();
  expect(mockSend).not.toHaveBeenCalled();
  expect(mockFiles.size).toBe(2);
  expect(reactNative).toHaveBeenCalledTimes(1);

  mockUnreadable = false;
  start();
  await settle();
  expect(mockSend).toHaveBeenCalledTimes(2);
  expect(mockFiles.size).toBe(0);
});

it("leaves what waits alone while no server is chosen", async () => {
  mockFiles.set("1.json", JSON.stringify({ server: "https://tokuly.example", report: {} }));
  mockServer = "";
  start();
  onError(new TypeError("boom"), true);
  await settle();
  expect(mockSend).not.toHaveBeenCalled();
  expect(mockFiles.size).toBe(1);
  expect(reactNative).toHaveBeenCalledTimes(1);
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
