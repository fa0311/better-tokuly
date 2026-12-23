import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PushNudge } from "../push-nudge";

const mockStored = new Map<string, string>();
jest.mock("#/platform/secure-storage", () => ({
  readJson: async (key: string, _schema: unknown, fallback: unknown) =>
    mockStored.has(key) ? JSON.parse(mockStored.get(key) ?? "") : fallback,
  writeJson: async (key: string, value: unknown) => void mockStored.set(key, JSON.stringify(value)),
  readSecureNow: () => null,
}));
jest.mock("expo-router", () => ({ usePathname: () => "/chats" }));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({ onFrame: () => () => undefined, start: () => undefined }),
}));
jest.mock("#/features/session/store", () => ({ useMe: () => ({ user: { id: "me" } }) }));
jest.mock("../push", () => ({
  enablePush: jest.fn(async () => undefined),
  usePushStatus: () => "off",
  usePush: { getState: () => ({ choice: null, permission: "undetermined" }) },
}));

beforeEach(() => {
  jest.useFakeTimers();
  mockStored.clear();
});
afterEach(() => jest.useRealTimers());

it("asks on a calm screen while push is off, and rests after later", async () => {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <PushNudge />
    </SafeAreaProvider>,
  );
  await act(async () => {
    jest.advanceTimersByTime(3000);
  });
  expect(screen.getByTestId("push-nudge")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("push-nudge-later"));
  expect(screen.queryByTestId("push-nudge")).toBeNull();
  expect(JSON.parse(mockStored.get("tokuly.nudge.push") ?? "{}").count).toBe(1);
});
