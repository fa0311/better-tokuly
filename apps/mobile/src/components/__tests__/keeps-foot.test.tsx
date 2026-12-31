import { fireEvent, render } from "@testing-library/react-native";
import { useRef } from "react";
import { type ScrollViewInstance, View } from "react-native";
import * as Controller from "react-native-keyboard-controller";
import * as Reanimated from "react-native-reanimated";
import { KeyboardAvoidingView } from "../keyboard";

const WINDOW = 800;
/** Under the part that keeps clear of the keyboard: the tabs. */
const TABS = 60;
const WHOLE = WINDOW - 100 - TABS;
type Heard = Record<"onSync" | "onMove" | "onEnd", (event: { height: number }) => void>;
let heard: Heard;
const offset = { value: 0, get: () => offset.value };
const scrolled = jest.fn();
/** How far the platform lets the list go. */
let end = Number.POSITIVE_INFINITY;

jest
  .spyOn(jest.requireActual("react-native"), "findNodeHandle", "get")
  .mockReturnValue((view: unknown) => (view ? 7 : null));

beforeEach(() => {
  jest.spyOn(Controller, "useKeyboardHandler").mockImplementation((handler) => {
    heard = handler as unknown as Heard;
  });
  Object.assign(jest.requireMock("react-native-keyboard-controller"), {
    useWindowDimensions: () => ({ width: 400, height: WINDOW }),
    KeyboardControllerNative: { viewPositionInWindow: async () => ({ x: 0, y: 100 }) },
  });
  jest.spyOn(Reanimated, "useScrollOffset").mockReturnValue(offset as never);
  jest.spyOn(Reanimated, "useSharedValue").mockImplementation(((first: unknown) => {
    const kept = useRef(first);
    return useRef({
      get: () => kept.current,
      set: (next: unknown) => {
        kept.current = next;
      },
    }).current;
  }) as never);
  jest.spyOn(Reanimated, "scrollTo").mockImplementation((_list, _x, y) => {
    scrolled(y);
    offset.value = Math.min(y, end);
  });
});

/** A list scrolled to `at`, in a part that ends above the tabs. */
async function opened(at: number) {
  offset.value = at;
  scrolled.mockClear();
  end = Number.POSITIVE_INFINITY;
  const scrollTo = ({ y }: { y: number }) => {
    offset.value = Math.min(y, end);
  };
  const scroller = { current: { scrollTo } as unknown as ScrollViewInstance };
  const { getByTestId } = await render(
    <KeyboardAvoidingView testID="part" keepsFootOf={scroller}>
      <View testID="within" />
    </KeyboardAvoidingView>,
  );
  await fireEvent(getByTestId("part"), "layout", {
    nativeEvent: { layout: { x: 0, y: 0, width: 400, height: WHOLE } },
  });
  /** The part has got its room above a keyboard that covers so much of it. */
  return (covers: number) =>
    fireEvent(getByTestId("within").parent as never, "layout", {
      nativeEvent: { layout: { x: 0, y: 0, width: 400, height: WHOLE - covers } },
    });
}

it("the list goes along with the keyboard, by what that covers of it, and back", async () => {
  await opened(500);
  for (const height of [30, 160, 300]) heard.onMove({ height });
  heard.onEnd({ height: 300 });
  // The first 60 are over the tabs only.
  expect(scrolled.mock.calls.flat()).toEqual([600, 740, 740]);
  heard.onEnd({ height: 340 }); // the rows of suggestions
  expect(offset.value).toBe(780);
  offset.value = 700; // scrolled by hand meanwhile
  for (const height of [160, 0]) heard.onMove({ height });
  heard.onEnd({ height: 0 });
  expect(offset.value).toBe(420);
});

it("a keyboard that covers nothing of it leaves the list alone, and it stops at its top", async () => {
  await opened(500);
  heard.onEnd({ height: 0 });
  expect(scrolled).not.toHaveBeenCalled();
  heard.onEnd({ height: 300 });
  offset.value = 50;
  heard.onEnd({ height: 0 });
  expect(offset.value).toBe(0);
});

it("a list at its end goes the whole way once the part is as short as the keyboard makes it", async () => {
  const laidOut = await opened(500);
  end = 500;
  heard.onEnd({ height: 340 });
  expect(offset.value).toBe(500);
  await laidOut(240); // the room of a moment before
  expect(offset.value).toBe(500);
  end = 780;
  await laidOut(280);
  expect(offset.value).toBe(780);
  offset.value = 700; // scrolled by hand: the step was made
  await laidOut(280);
  expect(offset.value).toBe(700);
});
