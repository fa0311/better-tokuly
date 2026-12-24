import { fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppUpdate, appUpdateStore } from "../app-update";
import { startUpdate, useSelfUpdate } from "../self-update";

jest.mock("#/lib/api", () => {
  const { VersionGate } = jest.requireActual("@tokuly/api");
  return {
    versionGate: new VersionGate(),
    api: () => ({ session: { state: { status: "signedOut" } } }),
  };
});
jest.mock("#/lib/realtime", () => ({ realtime: jest.fn() }));
jest.mock("#/features/session/session", () => ({ switchServer: jest.fn() }));
jest.mock("#/lib/config", () => ({ SERVER_URL: "https://tokuly.example" }));
jest.mock("#/platform/device", () => ({ appVersion: "0.3.0", osKind: "android" }));
jest.mock("#/platform/secure-storage", () => ({
  readSecure: async () => null,
  readSecureNow: () => null,
  writeSecure: async () => undefined,
}));
// Installed from GitHub's APK: the update is downloaded and installed in the app.
jest.mock("../self-update", () => ({
  ...jest.requireActual("../self-update"),
  selfUpdates: () => true,
  sweepUpdates: jest.fn(),
  startUpdate: jest.fn(async () => undefined),
}));

const release = (version: string) => ({
  version,
  url: `https://github.com/fa0311/better-tokuly/releases/tag/v${version}`,
  publishedAt: "2026-12-11T16:49:46Z",
  apk: {
    url: `https://github.com/fa0311/better-tokuly/releases/download/v${version}/tokuly-${version}-android.apk`,
    sha256: "a".repeat(64),
    size: 275244036,
  },
});

function serve(body: Record<string, unknown>) {
  globalThis.fetch = jest.fn(async () => ({ ok: true, json: async () => body })) as never;
}

async function show() {
  appUpdateStore.setState({ release: null, dismissed: null, lookedAt: 0 });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <AppUpdate />
    </SafeAreaProvider>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  useSelfUpdate.setState({ step: { kind: "idle" }, pending: null });
});

it("updates a release install to the newer release in the app, not the pre-release", async () => {
  serve({
    android: null,
    latest: "0.3.1",
    prerelease: "0.4.0-rc.1",
    minimum: null,
    releases: { stable: release("0.3.1"), prerelease: release("0.4.0-rc.1") },
  });
  await show();
  expect(await screen.findByTestId("app-update-card")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("app-update-open"));
  expect(startUpdate).toHaveBeenCalledWith(expect.objectContaining({ version: "0.3.1" }));
});

it("uses the same flow on the screen that blocks a version too old", async () => {
  serve({
    android: null,
    latest: "0.4.0",
    minimum: "0.4.0",
    releases: { stable: release("0.4.0"), prerelease: null },
  });
  await show();
  expect(await screen.findByTestId("app-update-required")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("app-update-open"));
  expect(startUpdate).toHaveBeenCalledWith(expect.objectContaining({ version: "0.4.0" }));
});

it("shows the download's progress and says why it failed", async () => {
  serve({
    latest: "0.3.1",
    minimum: null,
    releases: { stable: release("0.3.1"), prerelease: null },
  });
  await show();
  await screen.findByTestId("app-update-card");
  useSelfUpdate.setState({ step: { kind: "downloading", fraction: 0.42 } });
  expect(await screen.findByTestId("app-update-progress")).toHaveStyle({ width: "42%" });
  useSelfUpdate.setState({ step: { kind: "failed", reason: "signer" } });
  expect(await screen.findByTestId("app-update-page")).toBeTruthy();
});
