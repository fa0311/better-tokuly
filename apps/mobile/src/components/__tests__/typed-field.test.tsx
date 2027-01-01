import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { type ComponentRef, createRef, useContext, useEffect, useState } from "react";
import { FlatList as BareList, Dimensions, ScrollView, Text, TextInput, View } from "react-native";
import * as Controller from "react-native-keyboard-controller";
import * as Reanimated from "react-native-reanimated";
import { KeyboardAwareScrollView } from "../keyboard";
import { FlashList } from "../list";
import { FormScrollView, type Part, Reveal } from "../reveal";
import { FlatList, ScrollView as KitScrollView, ROOM_UNDER } from "../scroll-view";

/** From the window's top: what is seen of the form, all of the form, and the field typed in. */
const SEEN = { top: 100, bottom: 400, height: 300 };
const FORM = { top: 40, bottom: 620, height: 580 };
let field = { top: 0, bottom: 0, height: 0 };

const scrollTo = jest.fn();
const form = { getBoundingClientRect: () => FORM, contains: () => true };
const input = { getBoundingClientRect: () => field };

const FORM_IN_SHEET = (
  <FormScrollView testID="fields" footer={<Text>save</Text>}>
    <View />
  </FormScrollView>
);

/** The sheet got lower: what scrolls in it is laid out again while `typedIn` has the keyboard. */
async function lower(typedIn: unknown = input, scrolls = FORM_IN_SHEET) {
  jest
    .spyOn(TextInput.State, "currentlyFocusedInput")
    .mockReturnValue(typedIn as ReturnType<typeof TextInput.State.currentlyFocusedInput>);
  await render(scrolls);
  await laidOut(SEEN.height);
}

const laidOut = (height: number) =>
  act(async () => {
    fireEvent(screen.getByTestId("fields"), "layout", {
      nativeEvent: { layout: { ...SEEN, height } },
    });
    await new Promise((frame) => requestAnimationFrame(frame));
  });

const SCROLLS = { getBoundingClientRect: () => SEEN };

beforeEach(() => {
  scrollTo.mockClear();
  Object.assign(ScrollView.prototype, {
    scrollTo,
    getInnerViewRef: () => form,
    getNativeScrollRef: () => SCROLLS,
  });
});

it("brings the whole field typed in above what stands under the form", async () => {
  field = { top: 370, bottom: 412, height: 42 };
  await lower();
  // 60 were scrolled; its last 12 come into view, with room for what is said about it.
  expect(scrollTo).toHaveBeenCalledWith({ y: 60 + 12 + ROOM_UNDER, animated: false });
});

it("has room under it for what is said about it and the whole button that sends it", () => {
  // `gap-1.5` and the line of a message with its leading, `gap-4`, of 14 px each `rem`, and the tall button.
  expect(ROOM_UNDER).toBeGreaterThan(0.375 * 14 + 20 + 14 + 56);
});

it("does so in whatever scrolls, a form or not, and still tells who asks of its layout", async () => {
  field = { top: 370, bottom: 412, height: 42 };
  const onLayout = jest.fn();
  const ref = createRef<ComponentRef<typeof ScrollView>>();
  await lower(
    input,
    <KitScrollView ref={ref} testID="fields" onLayout={onLayout}>
      <View />
    </KitScrollView>,
  );
  expect(scrollTo).toHaveBeenCalledWith({ y: 60 + 12 + ROOM_UNDER, animated: false });
  expect(onLayout).toHaveBeenCalledTimes(1);
  expect(ref.current?.scrollTo).toBe(scrollTo);
});

it("leaves a field that is all in view with the room under it where it is", async () => {
  field = { top: 250, bottom: 292, height: 42 };
  await lower();
  expect(scrollTo).not.toHaveBeenCalled();
});

it("brings the button under a field that is in view itself into view too", async () => {
  field = { top: 300, bottom: 390, height: 90 };
  await lower();
  expect(scrollTo).toHaveBeenCalledWith({ y: 60 - 10 + ROOM_UNDER, animated: false });
});

it("moves nothing as what scrolls gets higher again", async () => {
  field = { top: 250, bottom: 292, height: 42 };
  await lower();
  // It was scrolled by hand since.
  field = { top: 330, bottom: 372, height: 42 };
  await laidOut(SEEN.height + 10);
  expect(scrollTo).not.toHaveBeenCalled();
});

it.each([
  [
    "a list",
    <FlatList
      key=""
      testID="fields"
      data={[]}
      renderItem={() => null}
      ListFooterComponent={<View />}
    />,
  ],
  [
    "a list that recycles",
    <FlashList key="" testID="fields" data={[]} renderItem={null} ListFooterComponent={<View />} />,
  ],
])("does so for a field at the foot of %s", async (_name, list) => {
  field = { top: 370, bottom: 412, height: 42 };
  const native = { scrollTo, getInnerViewRef: () => form, getNativeScrollRef: () => SCROLLS };
  jest.spyOn(BareList.prototype, "getNativeScrollRef").mockReturnValue(native as never);
  await lower(input, list);
  expect(scrollTo).toHaveBeenCalledWith({ y: 60 + 12 + ROOM_UNDER, animated: false });
});

it("leaves a field taller than the room to the caret", async () => {
  field = { top: 90, bottom: 450, height: 360 };
  await lower();
  expect(scrollTo).not.toHaveBeenCalled();
});

it("does nothing while nothing is typed in", async () => {
  await lower(null);
  expect(scrollTo).not.toHaveBeenCalled();
});

const FIELD = 7;
const event = (keyboard: number) =>
  ({ target: FIELD, height: Dimensions.get("window").height - keyboard }) as never;

/** On a page: `input` has the focus, and the caret of `caretOf` is known. What is told of the keyboard and the caret. */
async function onPage(caretOf = FIELD, inIt = <View />) {
  jest
    .spyOn(TextInput.State, "currentlyFocusedInput")
    .mockReturnValue(input as unknown as ReturnType<typeof TextInput.State.currentlyFocusedInput>);
  jest.spyOn(Reanimated, "useSharedValue").mockImplementation(((value: unknown) => {
    const [shared] = useState(() => ({ get: () => value, set: (next: unknown) => (value = next) }));
    return shared;
  }) as never);
  jest
    .spyOn(Controller, "useKeyboardContext")
    .mockReturnValue({ selection: { get: () => ({ target: caretOf }) } } as never);
  const keyboard = jest.spyOn(Controller, "useKeyboardHandler").mockClear();
  const caret = jest.spyOn(Controller, "useFocusedInputHandler").mockClear();
  await render(<KeyboardAwareScrollView>{inIt}</KeyboardAwareScrollView>);
  return {
    /** The keyboard's top is now so far from the window's. */
    keyboardAt: (top: number, told: "onStart" | "onEnd" = "onEnd") =>
      act(async () => keyboard.mock.lastCall?.[0][told]?.(event(top))),
    caretKnown: () => act(async () => caret.mock.lastCall?.[0].onSelectionChange?.({} as never)),
  };
}

afterEach(() => jest.restoreAllMocks());

it("brings the whole field typed in on a page above the keyboard, in place of the library's glide", async () => {
  field = { top: 210, bottom: 270, height: 60 };
  const { keyboardAt } = await onPage();
  await keyboardAt(260, "onStart");
  expect(scrollTo).not.toHaveBeenCalled();
  await keyboardAt(260);
  expect(scrollTo).toHaveBeenCalledTimes(1);
  expect(scrollTo).toHaveBeenCalledWith({ y: 60 + 10 + ROOM_UNDER, animated: true });
});

it("leaves a field of a page that the keyboard does not reach", async () => {
  field = { top: 110, bottom: 160, height: 50 };
  const { keyboardAt } = await onPage();
  await keyboardAt(260);
  expect(scrollTo).not.toHaveBeenCalled();
});

it("reckons with the keyboard as it is at that moment, also when it grew in one step", async () => {
  field = { top: 130, bottom: 160, height: 30 };
  const { keyboardAt } = await onPage();
  await keyboardAt(260);
  expect(scrollTo).not.toHaveBeenCalled();
  await keyboardAt(230);
  expect(scrollTo).toHaveBeenCalledWith({ y: 60 - 70 + ROOM_UNDER, animated: true });
});

it("waits for the caret of a field the focus went to, which the library glides to first", async () => {
  field = { top: 210, bottom: 270, height: 60 };
  const { keyboardAt, caretKnown } = await onPage(FIELD + 1);
  await keyboardAt(260);
  expect(scrollTo).not.toHaveBeenCalled();
  await caretKnown();
  expect(scrollTo).toHaveBeenCalledWith({ y: 60 + 10 + ROOM_UNDER, animated: true });
  // Only for the focus, not with every letter: the page may be scrolled away from the field.
  await caretKnown();
  expect(scrollTo).toHaveBeenCalledTimes(1);
});

/** A part of the page that says it has to be seen whole with the field in it. */
function Whole({ part }: { part: { top: number; bottom: number; height: number } }) {
  const reveal = useContext(Reveal);
  useEffect(() => {
    reveal({ getBoundingClientRect: () => part, contains: () => true } as unknown as Part);
  }, [reveal, part]);
  return null;
}

it("keeps what is to be read with the field over the keyboard, and goes no further than that", async () => {
  field = { top: 150, bottom: 200, height: 50 };
  const { keyboardAt } = await onPage(
    FIELD,
    <Whole part={{ top: 150, bottom: 280, height: 130 }} />,
  );
  scrollTo.mockClear();
  await keyboardAt(260);
  expect(scrollTo).toHaveBeenCalledWith({ y: 60 + 20 + 16, animated: true });
});

it("has the field over the keyboard where there is no room for all of that", async () => {
  field = { top: 210, bottom: 270, height: 60 };
  const { keyboardAt } = await onPage(
    FIELD,
    <Whole part={{ top: 200, bottom: 390, height: 190 }} />,
  );
  scrollTo.mockClear();
  await keyboardAt(260);
  expect(scrollTo).toHaveBeenCalledWith({ y: 60 + 10 + ROOM_UNDER, animated: true });
});
