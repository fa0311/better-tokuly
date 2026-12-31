import { act, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { Platform, Text, TextInput } from "react-native";
import { KeyboardController, KeyboardControllerNative } from "react-native-keyboard-controller";
import { Sheet } from "../sheet";
import { Toaster } from "../toast";

jest.mock("react-native-keyboard-controller", () => ({
  ...require("react-native-keyboard-controller/jest"),
  KeyboardControllerNative: { viewPositionInWindow: jest.fn() },
}));

/** Stands for the field: a node by its number, which is what the platform is asked with. */
const A_NODE = 7;
let mockSay: (count: number) => void;
/** What shows is the same in every window. */
let mockCount = 0;
jest.mock("sonner-native", () => ({
  toast: Object.assign(jest.fn(), {
    __said: jest.fn(),
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
    warning: jest.fn(),
    dismiss: jest.fn(),
  }),
  Toaster: function Fake({
    offset,
    ToastWrapper: Wrapper,
    positionerStyle,
  }: {
    offset?: number;
    ToastWrapper: (props: { toastId: number; children: ReactNode }) => ReactNode;
    positionerStyle: { opacity: number };
  }) {
    const { useEffect, useState } = jest.requireActual<typeof import("react")>("react");
    const { View } = jest.requireActual<typeof import("react-native")>("react-native");
    const [count, setCount] = useState(mockCount);
    useEffect(() => {
      mockSay = (now) => {
        mockCount = now;
        setCount(now);
      };
    }, []);
    return (
      <View
        testID="toasts"
        accessibilityValue={{ now: offset, text: positionerStyle.opacity ? "seen" : "unseen" }}
      >
        {Array.from({ length: count }, (_, at) => (
          <Wrapper key={String(at)} toastId={at}>
            <View />
          </Wrapper>
        ))}
      </View>
    );
  },
}));

const place = () => screen.getByTestId("toasts").props.accessibilityValue;
const say = (count: number) => act(async () => mockSay(count));

/** The field somebody types in stands from `y` on, `height` tall, over a keyboard 300 tall. */
function typesIn(y: number, height: number) {
  jest.spyOn(TextInput.State, "currentlyFocusedInput").mockReturnValue(A_NODE as never);
  KeyboardControllerNative.viewPositionInWindow = jest.fn(async () => ({
    x: 0,
    y,
    width: 300,
    height,
  }));
  jest.mocked(KeyboardController.isVisible).mockReturnValue(true);
  jest.mocked(KeyboardController.state).mockReturnValue({ height: 300 } as never);
}

describe("a toast that comes while somebody types", () => {
  it("is placed once, before it is seen, and stays there whatever becomes of the field", async () => {
    await render(
      <>
        <Toaster />
        <TextInput testID="f" />
      </>,
    );
    const usual = place().now;
    await typesIn(usual + 60, 50);
    const under = usual + 60 + 50 + 8;
    await say(1);
    expect(place()).toEqual({ now: under, text: "seen" });
    // The form scrolls, and another comes.
    await typesIn(usual + 400, 50);
    await say(2);
    expect(place().now).toBe(under);
    await say(0);
    expect(place().now).toBe(under);
    // The next one is asked for anew, unseen until the platform has said where the field is.
    const answer = Promise.withResolvers<{ x: number; y: number; width: number; height: number }>();
    KeyboardControllerNative.viewPositionInWindow = () => answer.promise;
    await say(1);
    expect(place().text).toBe("unseen");
    await act(async () => answer.resolve({ x: 0, y: usual + 400, width: 300, height: 50 }));
    expect(place()).toEqual({ now: usual, text: "seen" });
  });

  it("stands where it stood, and is seen all the time, as a sheet opens and closes under it", async () => {
    jest.replaceProperty(Platform, "OS", "android");
    const app = (open: boolean) => (
      <>
        <Toaster />
        <Sheet visible={open} onClose={() => {}} testID="sheet">
          <Text>a question</Text>
        </Sheet>
      </>
    );
    const { rerender } = await render(app(false));
    await say(0);
    await typesIn(place().now + 60, 50);
    await say(1);
    const stood = place();
    // Nobody is asked again: the answer would come after it has been seen elsewhere.
    KeyboardControllerNative.viewPositionInWindow = jest.fn(() => new Promise<never>(() => {}));
    jest.spyOn(TextInput.State, "currentlyFocusedInput").mockReturnValue(null as never);
    await rerender(app(true));
    expect(place()).toEqual(stood);
    await rerender(app(false));
    expect(place()).toEqual(stood);
    expect(KeyboardControllerNative.viewPositionInWindow).not.toHaveBeenCalled();
  });
});
