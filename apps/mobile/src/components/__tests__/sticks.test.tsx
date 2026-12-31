import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { type RefObject, useRef } from "react";
import {
  Animated,
  type HostInstance,
  type ScrollViewInstance,
  StyleSheet,
  View,
} from "react-native";
import { ArrivedPill } from "#/components/arrivals";
import { useSticks } from "#/components/sticks";

jest.unmock("#/components/sticks");

/** The page's window is 100 to 500; the line is 40 high and stands `line` from the start of what is in it. */
const page = { scrolled: 0, line: 300, end: 2000 };
const rect = (top: number, height: number, left = 0, width = 360) =>
  ({ top, bottom: top + height, height, left, width }) as DOMRect;
const inPage = (at: number, height: number) => rect(100 - page.scrolled + at, height, 16, 328);
const scrollTo = jest.fn();
const scroller = {
  current: {
    getInnerViewRef: () => ({ getBoundingClientRect: () => inPage(0, 2000) }),
    getNativeScrollRef: () => ({ getBoundingClientRect: () => rect(100, 400) }),
    scrollTo,
  },
} as unknown as RefObject<ScrollViewInstance | null>;

/** What the platform moves in the event of the scrolling, and whether it still does. */
let scrolled: Animated.Value | undefined;
beforeEach(() => {
  jest.spyOn(Animated, "attachNativeEvent").mockImplementation((_view, _event, [mapping]) => {
    scrolled = (mapping as { nativeEvent: { contentOffset: { y: Animated.Value } } }).nativeEvent
      .contentOffset.y;
    return {
      detach: () => {
        scrolled = undefined;
      },
    };
  });
  Object.assign(page, { scrolled: 0, line: 300, end: 2000 });
  scrollTo.mockClear();
  // Test views have no place of their own.
  const drawn = (View as unknown as { prototype: HostInstance }).prototype;
  jest.spyOn(drawn, "getBoundingClientRect").mockImplementation(function (this: unknown) {
    const { props } = this as { props: { testID?: string; pointerEvents?: string } };
    // What is over the page starts where the page's parent does, 60 above it.
    if (props.pointerEvents === "box-none") return rect(40, 460);
    return props.testID === "list"
      ? inPage(page.line, page.end - page.line)
      : inPage(page.line, 40);
  });
});

let look = () => {};
const onShow = jest.fn();
function Page({ label }: { label: string | false }) {
  const list = useRef<HostInstance>(null);
  const sticks = useSticks(scroller);
  look = sticks.look;
  return sticks.over(
    <View ref={list} testID="list">
      <ArrivedPill testID="pill" label={label} within={list} onShow={onShow} />
    </View>,
  );
}

/** How far under the page's top edge the word stands. */
function stands() {
  const at = StyleSheet.flatten(screen.getByTestId("pill").parent?.props.style);
  const under = at.transform[0].translateY;
  return typeof under === "number" ? under : under.__getValue();
}

it.each([
  ["in its line while that is in view", 0, 300],
  ["in its line until that is at the top edge", 292, 8],
  ["under the top edge once the line is scrolled past", 1200, 8],
  ["no further than the list goes", 1980, -20],
])("stands %s", async (_where, scrolled, under) => {
  page.scrolled = scrolled;
  await render(<Page label="1件" />);
  expect(stands()).toBe(under);
  const over = StyleSheet.flatten(screen.getByTestId("pill").parent?.parent?.props.style);
  expect(over).toMatchObject({ top: 60, height: 400 });
});

it("follows the scrolling, and lets go of it with the word", async () => {
  const { rerender } = await render(<Page label="1件" />);
  await act(async () => scrolled?.setValue(100));
  expect(stands()).toBe(200);
  await act(async () => scrolled?.setValue(700));
  expect(stands()).toBe(8);
  await rerender(<Page label={false} />);
  expect(scrolled).toBeUndefined();
});

it("goes along when what is above its line gets longer, and goes with the word", async () => {
  const { rerender } = await render(<Page label="1件" />);
  page.line = 380;
  await act(async () => look());
  expect(stands()).toBe(380);
  await rerender(<Page label={false} />);
  expect(screen.queryByTestId("pill")).toBeNull();
});

it("shows what waits on a press, and goes back to the line only where it was scrolled past", async () => {
  await render(<Page label="1件" />);
  await fireEvent.press(screen.getByTestId("pill"));
  expect(onShow).toHaveBeenCalledTimes(1);
  expect(scrollTo).not.toHaveBeenCalled();
  page.scrolled = 1200;
  await fireEvent.press(screen.getByTestId("pill"));
  expect(scrollTo).toHaveBeenCalledWith({ y: 292, animated: false });
});
