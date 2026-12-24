import { fireEvent, render, screen } from "@testing-library/react-native";
import { Linking } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppUpdate, appUpdateStore } from "../app-update";

jest.mock("#/lib/config", () => ({ SERVER_URL: "https://tokuly.example" }));
jest.mock("#/platform/device", () => ({ appVersion: "0.3.0-rc.6", osKind: "android" }));
const mockStored = new Map<string, string>();
jest.mock("#/platform/secure-storage", () => ({
  readSecure: async (key: string) => mockStored.get(key) ?? null,
  readSecureNow: () => null,
  writeSecure: async (key: string, value: string) => void mockStored.set(key, value),
}));

function serve(body: Record<string, string | null>) {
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

const RELEASE = "https://github.com/fa0311/better-tokuly/releases/tag/v0.3.0-rc.8";

beforeEach(() => mockStored.clear());

it("offers a newer version until it is told later, and again for the next one", async () => {
  serve({ android: RELEASE, ios: null, latest: "0.3.0-rc.8", minimum: null });
  await show();
  expect(await screen.findByTestId("app-update-card")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("app-update-later"));
  expect(screen.queryByTestId("app-update-card")).toBeNull();
  expect(mockStored.get("tokuly.update.dismissed")).toBe("0.3.0-rc.8");

  serve({ android: RELEASE, ios: null, latest: "0.3.0-rc.9", minimum: null });
  await show();
  expect(await screen.findByTestId("app-update-card")).toBeTruthy();
});

it("blocks a version older than the minimum", async () => {
  serve({ android: RELEASE, ios: null, latest: "0.3.0-rc.8", minimum: "0.3.0-rc.7" });
  await show();
  expect(await screen.findByTestId("app-update-required")).toBeTruthy();
  expect(screen.queryByTestId("app-update-card")).toBeNull();
});

it("says nothing when the server names no version", async () => {
  serve({ android: null, ios: null, latest: null, minimum: null });
  await show();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(screen.queryByTestId("app-update-card")).toBeNull();
  expect(screen.queryByTestId("app-update-required")).toBeNull();
});

it("offers an app on a pre-release the newest pre-release, with its own release page", async () => {
  const pre = "https://github.com/fa0311/better-tokuly/releases/tag/v0.4.0-rc.1";
  serve({
    android: "https://github.com/fa0311/better-tokuly/releases/tag/v0.3.0",
    ios: null,
    latest: "0.3.0",
    prerelease: "0.4.0-rc.1",
    androidPrerelease: pre,
    minimum: null,
  });
  await show();
  expect(await screen.findByTestId("app-update-card")).toBeTruthy();
  const opened = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
  await fireEvent.press(screen.getByTestId("app-update-open"));
  expect(opened).toHaveBeenCalledWith(pre);
  await fireEvent.press(screen.getByTestId("app-update-later"));
  expect(mockStored.get("tokuly.update.dismissed")).toBe("0.4.0-rc.1");
});

it("offers nothing newer than the app's own pre-release when only older releases are out", async () => {
  serve({
    android: "https://github.com/fa0311/better-tokuly/releases/tag/v0.2.0",
    ios: null,
    latest: "0.2.0",
    prerelease: "0.3.0-rc.5",
    androidPrerelease: "https://github.com/fa0311/better-tokuly/releases/tag/v0.3.0-rc.5",
    minimum: null,
  });
  await show();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(screen.queryByTestId("app-update-card")).toBeNull();
});
