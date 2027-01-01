import { screen } from "@testing-library/react-native";
import * as Controller from "react-native-keyboard-controller";
import { measure } from "react-native-reanimated";

const WINDOW = 914;

/**
 * A keyboard of this height is up, in a window whose parts end so far above its lower edge. They are as the UI thread
 * finds them: no layout is told of. What is returned puts it away.
 */
export function keyboardUp(height: number, { endsAbove = 0, top = 49 } = {}) {
  const window = { width: 411, height: WINDOW, scale: 2.6, fontScale: 1 };
  const spies = [
    jest
      .spyOn(Controller, "useReanimatedKeyboardAnimation")
      .mockReturnValue({ height: { value: -height }, progress: { value: 1 } } as never),
    jest.spyOn(Controller, "useWindowDimensions").mockReturnValue(window),
  ];
  jest.mocked(measure).mockReturnValue({ pageY: top, height: WINDOW - endsAbove - top } as never);
  return () => {
    for (const spy of spies) spy.mockRestore();
  };
}

/** The part of the screen that keeps clear of the keyboard with this in it, its own included. */
export function clearOfKeyboard(testID: string) {
  let room = screen.getByTestId(testID).parent;
  while (room && room.props.testID !== "keyboard-room") room = room.parent;
  return room?.parent;
}
