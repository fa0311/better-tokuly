import { AppState } from "react-native";

const mockNative = { isOnScreen: jest.fn(), addListener: jest.fn() };
let mockBuilt = true;
jest.mock("expo", () => ({
  NativeModule: class {},
  requireOptionalNativeModule: () => (mockBuilt ? mockNative : null),
}));

const load = () => {
  jest.resetModules();
  return require("../on-screen.android") as typeof import("../on-screen.android");
};

describe("whether the app is on screen, on Android", () => {
  it("is what the system says of all its windows, whatever its own window does", () => {
    const { isOnScreen, watchOnScreen } = load();
    (AppState as { currentState: string }).currentState = "background";
    mockNative.isOnScreen.mockReturnValue(true);
    expect(isOnScreen()).toBe(true);
    const remove = jest.fn();
    mockNative.addListener.mockReturnValue({ remove });
    const changed = jest.fn();
    watchOnScreen(changed)();
    expect(mockNative.addListener).toHaveBeenCalledWith("onChange", changed);
    expect(remove).toHaveBeenCalled();
  });

  it("follows the app's own window in a build from before the module", () => {
    mockBuilt = false;
    const { isOnScreen } = load();
    const { AppState: state } = require("react-native") as typeof import("react-native");
    (state as { currentState: string }).currentState = "background";
    expect(isOnScreen()).toBe(false);
    (state as { currentState: string }).currentState = "active";
    expect(isOnScreen()).toBe(true);
  });
});
