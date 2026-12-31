import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { type ComponentRef, createRef } from "react";
import { Dimensions, ScrollView, Text, TextInput, View } from "react-native";
import * as Controller from "react-native-keyboard-controller";
import { KeyboardAwareScrollView } from "../keyboard";
import { FormScrollView } from "../reveal";
import { ScrollView as KitScrollView, ROOM_UNDER } from "../scroll-view";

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
  await act(async () => {
    fireEvent(screen.getByTestId("fields"), "layout", { nativeEvent: { layout: SEEN } });
    await new Promise((frame) => requestAnimationFrame(frame));
  });
}

beforeEach(() => {
  scrollTo.mockClear();
  Object.assign(ScrollView.prototype, {
    scrollTo,
    getInnerViewRef: () => form,
    getNativeScrollRef: () => ({ getBoundingClientRect: () => SEEN }),
  });
});

it("brings the whole field typed in above what stands under the form", async () => {
  field = { top: 370, bottom: 412, height: 42 };
  await lower();
  // 60 were scrolled; its last 12 come into view, with room for what is said about it.
  expect(scrollTo).toHaveBeenCalledWith({ y: 60 + 12 + ROOM_UNDER, animated: false });
});

it("has room for the next field under it, the whole box", () => {
  // `gap-2` and `min-h-12`, of 14 px each `rem`.
  expect(ROOM_UNDER).toBeGreaterThan(0.5 * 14 + 3 * 14);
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

it("leaves a field that is all in view where it is", async () => {
  field = { top: 300, bottom: 342, height: 42 };
  await lower();
  expect(scrollTo).not.toHaveBeenCalled();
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

/** On a page: the keyboard over it is up, or has gone to another field. Its top is 260 from the window's. */
async function keyboardUp(typedIn: unknown = input) {
  jest
    .spyOn(TextInput.State, "currentlyFocusedInput")
    .mockReturnValue(typedIn as ReturnType<typeof TextInput.State.currentlyFocusedInput>);
  const handler = jest.spyOn(Controller, "useKeyboardHandler");
  await render(
    <KeyboardAwareScrollView>
      <View />
    </KeyboardAwareScrollView>,
  );
  const event = { height: Dimensions.get("window").height - 260 } as never;
  for (const told of ["onStart", "onEnd"] as const)
    await act(async () => {
      for (const [one] of [...handler.mock.calls]) one[told]?.(event);
    });
}

it("brings the whole field typed in on a page above the keyboard", async () => {
  field = { top: 170, bottom: 270, height: 100 };
  await keyboardUp();
  expect(scrollTo).toHaveBeenCalledWith({ y: 60 + 10 + ROOM_UNDER, animated: false });
});

it("leaves a field of a page that the keyboard does not reach", async () => {
  field = { top: 150, bottom: 250, height: 100 };
  await keyboardUp();
  expect(scrollTo).not.toHaveBeenCalled();
});
