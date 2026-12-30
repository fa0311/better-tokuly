import { render } from "@testing-library/react-native";
import { type ReactNode, useContext, useLayoutEffect } from "react";
import { KeyboardContext } from "react-native-keyboard-controller";
import { OwnKeyboard, WindowKeyboard } from "../window-keyboard.android";

const VIEW = 7;
jest.mock("expo", () => ({
  ...jest.requireActual("expo"),
  requireOptionalNativeModule: () => ({ ownKeyboard: true, pageUnder: true }),
  requireNativeView: () => "WindowKeyboardView",
}));
jest.mock("react-native-keyboard-controller", () => ({
  ...jest.requireActual("react-native-keyboard-controller/jest"),
  KeyboardContext: jest.requireActual("react").createContext({}),
}));
const mockListener = () => ({
  workletEventHandler: { registerForEvents: jest.fn(), unregisterFromEvents: jest.fn() },
});
jest.mock("react-native-reanimated", () => ({
  ...jest.requireActual("react-native-reanimated"),
  useSharedValue: (value: unknown) => jest.requireActual("react").useRef({ value }).current,
  useEvent: () => jest.requireActual("react").useRef(mockListener()).current,
}));

jest
  .spyOn(jest.requireActual("react-native"), "findNodeHandle", "get")
  .mockReturnValue((view: unknown) => (view ? VIEW : null));

const page = { reanimated: { height: { value: -300 } }, setKeyboardHandlers: jest.fn() };
const listener = mockListener();
const heard = listener.workletEventHandler;
let height: unknown;

/** What the library's `useKeyboardHandler` and `useReanimatedKeyboardAnimation` do with the context. */
function Hears() {
  const keyboard = useContext(KeyboardContext);
  height = keyboard.reanimated.height.value;
  useLayoutEffect(() => keyboard.setKeyboardHandlers(listener as never), [keyboard]);
  return null;
}
const over = (window: ReactNode) => (
  <KeyboardContext.Provider value={page as never}>
    <OwnKeyboard>
      <Hears />
      {window}
    </OwnKeyboard>
  </KeyboardContext.Provider>
);

it("what a window over the page draws hears of the keyboard in that window, and the page's is not touched", async () => {
  const { rerender } = await render(over(null));
  expect(height).toBe(0);
  expect(heard.registerForEvents).not.toHaveBeenCalled();
  // The window comes after what listens in it, and goes before.
  await rerender(over(<WindowKeyboard />));
  expect(heard.registerForEvents).toHaveBeenCalledWith(VIEW);
  await rerender(over(null));
  expect(heard.unregisterFromEvents).toHaveBeenCalledWith(VIEW);
  expect(page.setKeyboardHandlers).not.toHaveBeenCalled();
  expect(page.reanimated.height.value).toBe(-300);
});
